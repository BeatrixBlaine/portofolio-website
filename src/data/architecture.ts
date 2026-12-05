// Single source of truth for the NawasenaHost service map.
// Every port, database, scope and call below was read from the NawasenaHost repository:
// application.properties / application.yaml (ports, databases, OAuth2 scopes), the @FeignClient interfaces
// (who calls whom), the gateway routes and deploy/nginx/nginx.conf.

export type ServiceId =
  | "nginx"
  | "admin"
  | "gateway"
  | "eureka"
  | "auth"
  | "hotel"
  | "room"
  | "availability"
  | "booking"
  | "payment"
  | "customer";

export interface ServiceInfo {
  id: ServiceId;
  /** Full service name, as in the repository. */
  name: string;
  /** Short label used inside the diagram. */
  short: string;
  port: number;
  /** Own MySQL database, if the service has one. */
  db?: string;
  role: string;
  /** Gateway route(s) that lead to this service. */
  route?: string;
  /** OAuth2 scopes of its Client Credentials registration. */
  scopes?: string[];
  note?: string;
}

export const SERVICES: Record<ServiceId, ServiceInfo> = {
  nginx: {
    id: "nginx",
    name: "nginx",
    short: "nginx",
    port: 80,
    role: "Load balancer in front of the API gateway and the admin panel. It retries the next upstream on errors and timeouts.",
  },
  admin: {
    id: "admin",
    name: "admin-panel-service",
    short: "admin panel",
    port: 8089,
    role: "Thymeleaf admin dashboard with Chart.js. It logs the user in and calls the backend through the gateway with that user's token.",
  },
  gateway: {
    id: "gateway",
    name: "api-gateway",
    short: "api-gateway",
    port: 8888,
    role: "Spring Cloud Gateway. It checks the user's JWT and routes /api/** to the right service by name, through Eureka.",
  },
  eureka: {
    id: "eureka",
    name: "eureka-server",
    short: "eureka",
    port: 8761,
    role: "Service registry. Every service registers here, and the gateway and the Feign clients find services by name instead of by address.",
  },
  auth: {
    id: "auth",
    name: "auth-service",
    short: "auth",
    port: 8087,
    db: "nawasenahost_auth",
    role: "Logs users in, issues service tokens (OAuth2 Client Credentials), publishes the public keys (JWKS) and stores the audit logs.",
    route: "/api/auth/**, /api/audit-logs/**",
    note: "Receives audit events from every other service.",
  },
  hotel: {
    id: "hotel",
    name: "hotel-service",
    short: "hotel",
    port: 8081,
    db: "nawasenahost_hotel",
    role: "Hotel records. Each hotel is a tenant, and the other services check against it.",
    route: "/api/hotels/**",
    note: "Has no service token, so it forwards the user's token to send audit events.",
  },
  room: {
    id: "room",
    name: "room-service",
    short: "room",
    port: 8082,
    db: "nawasenahost_room",
    role: "Rooms of a hotel. It checks that the hotel exists and asks availability-service to set up the inventory for new rooms.",
    route: "/api/rooms/**",
    scopes: ["hotel.read", "inventory.write", "audit.write"],
  },
  availability: {
    id: "availability",
    name: "availability-service",
    short: "availability",
    port: 8083,
    db: "nawasenahost_availability",
    role: "Per-night room inventory: availability check, row lock, reserve and release. A unique key on (room, date) is the last safety net against double booking.",
    route: "/api/availabilities/**, /api/inventory/**",
    scopes: ["room.read", "audit.write"],
  },
  booking: {
    id: "booking",
    name: "booking-service",
    short: "booking",
    port: 8084,
    db: "nawasenahost_booking",
    role: "Orchestrates a booking: validates customer, hotel and room, saves it as PENDING, creates the payment and later confirms or cancels it.",
    route: "/api/bookings/**",
    scopes: [
      "hotel.read",
      "room.read",
      "payment.create",
      "payment.read",
      "availability.read",
      "availability.create",
      "customer.read",
      "audit.write",
    ],
  },
  payment: {
    id: "payment",
    name: "payment-service",
    short: "payment",
    port: 8086,
    db: "nawasenahost_payment",
    role: "Payments and refunds. It creates the payment as PENDING, confirms through booking-service, and refunds when a confirmed booking is cancelled.",
    route: "/api/payments/**",
    scopes: ["room.read", "booking.read", "booking.create", "audit.write"],
  },
  customer: {
    id: "customer",
    name: "customer-service",
    short: "customer",
    port: 8085,
    db: "nawasenahost_customer",
    role: "Guest records. It can also create a booking on a guest's behalf through booking-service.",
    route: "/api/customers/**",
    scopes: ["booking.create", "audit.write"],
  },
};

/** Services that sit behind the gateway routes. */
export const ROUTED: ServiceId[] = ["hotel", "room", "availability", "booking", "payment", "customer", "auth"];

/** Feign calls between services: from calls to, for the reason given. */
export const FEIGN_CALLS: { from: ServiceId; to: ServiceId; what: string }[] = [
  { from: "booking", to: "room", what: "room details" },
  { from: "booking", to: "customer", what: "customer check" },
  { from: "booking", to: "availability", what: "check, reserve and release nights" },
  { from: "booking", to: "hotel", what: "hotel check" },
  { from: "booking", to: "payment", what: "create, cancel and refund the payment" },
  { from: "room", to: "availability", what: "set up inventory for new rooms" },
  { from: "room", to: "hotel", what: "hotel check" },
  { from: "availability", to: "room", what: "room details" },
  { from: "customer", to: "booking", what: "create a booking" },
  { from: "payment", to: "booking", what: "read and confirm the booking" },
  { from: "payment", to: "room", what: "room details" },
];

/** Services that send audit events to auth-service. */
export const AUDIT_SOURCES: ServiceId[] = ["hotel", "room", "availability", "booking", "payment", "customer"];
