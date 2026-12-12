// Centralized store configuration for the NEXORA frontend simulation.
// All credentials and sample records here are for local browser demonstration only.

export const STORE_CONFIG = {
  brandName: 'KUPPILI HEMANTH',
  tagline: 'Experience Innovation & Premium Devices.',
  supportEmail: '',
  supportPhone: ' +91 95028 50367',
  storeAddress: 'Sky Co-Living PG, Adagupetaa, near JNTU, Hyderabad',
  currencySymbol: '₹',
  gstRate: 18,
  deliveryFee: 199,
  freeDeliveryThreshold: 50000,
  lowStockThreshold: 5,
  returnWindowDays: 7,
  defaultWarranty: '1 Year Limited Warranty',
  serviceablePins: ['500085', '500072', '560001', '560038', '600001', '400001', '110001', '500001', '411001', '700001', '380001', '682001'],
  portfolioDisclaimer: 'Portfolio project. No real payments are processed.'
}

export const DEMO_AUTH_CONFIG = {
  admin: {
    name: 'NEXORA Store Admin',
    email: 'admin@nexora.test',
    password: 'admin123',
    role: 'admin'
  },
  customer: {
    id: 'c1',
    name: 'Demo Customer',
    email: 'demo@nexora.test',
    phone: '9000000001',
    password: 'demo123',
    role: 'customer',
    avatar: 'A',
    registeredAt: '2026-01-01'
  }
}

export const ORDER_FLOW_STATUSES = [
  'Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered'
]

export const ALL_ORDER_STATUSES = [
  ...ORDER_FLOW_STATUSES,
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded'
]

export const DELIVERY_PARTNERS = [
  'BlueDart Air Express (Demo)',
  'Delhivery Priority (Demo)',
  'NEXORA Same-Day Courier (Demo)',
  'DTDC Insured Tech (Demo)'
]

export const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (Demo Simulation)', hint: 'Instant simulated verification · e.g. name@upi' },
  { id: 'card', label: 'Credit / Debit Card (Demo Simulation)', hint: 'Simulated authorization · card details are never stored' },
  { id: 'netbanking', label: 'Net Banking (Demo Simulation)', hint: 'Simulated bank redirect confirmation' },
  { id: 'cod', label: 'Cash on Delivery (Demo Simulation)', hint: 'Pay on simulated doorstep arrival' }
]
