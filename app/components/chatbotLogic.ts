interface Rule {
  keywords: string[]
  reply: string
}

const rules: Rule[] = [
  // Booking process
  {
    keywords: ['how to book', 'how do i book', 'book a service', 'make a booking', 'booking process'],
    reply: "To book a service: go to the Browse page, pick a category, find a provider you like, and click 'Book Now' on the service you want. Choose a date/time and your address, then submit the request. The provider will accept or reject it.",
  },
  // Payment
  {
    keywords: ['payment', 'pay', 'razorpay', 'how much', 'price', 'cost'],
    reply: "Once a provider accepts your booking, you can pay securely through Razorpay from your My Bookings page. Just click 'Pay Now' on the accepted booking and complete checkout.",
  },
  // Cancellation
  {
    keywords: ['cancel', 'cancellation', 'refund'],
    reply: "If a provider hasn't accepted your booking yet, it usually gets resolved quickly. If you need to cancel after acceptance, we recommend messaging the provider directly through the chat on your booking — they can update the status for you.",
  },
  // Reviews
  {
    keywords: ['review', 'rating', 'rate', 'feedback'],
    reply: "After your service is marked 'Completed', you'll see a 'Leave a Review' button on that booking in My Bookings. Your rating helps other customers and updates the provider's overall score.",
  },
  // Becoming a provider
  {
    keywords: ['become a provider', 'sign up as provider', 'offer service', 'list my service', 'become provider'],
    reply: "To become a provider: sign up and choose 'Offer a service', then complete your provider profile (category, bio, experience) and add the services you offer. Customers will then be able to find and book you.",
  },
  // Chat / messaging
  {
    keywords: ['chat', 'message', 'contact provider', 'talk to provider'],
    reply: "Once a booking is accepted, you'll see a 'Message' button on that booking — use it to chat directly with the provider in real time.",
  },
  // Account / login issues
  {
    keywords: ['login', 'log in', 'sign up', 'account', 'password', 'forgot password'],
    reply: "You can sign up or log in from the top-right of any page. If you're having trouble, double check you're using the same email you signed up with. We don't currently have a password reset flow, so reach out if you're stuck.",
  },

  // Category recommendations
  {
    keywords: ['leak', 'tap', 'pipe', 'water', 'toilet', 'drain', 'flush', 'plumb'],
    reply: "That sounds like a job for a Plumber 🔧. Head to the Browse page and filter by 'Plumber' to see available professionals near you.",
  },
  {
    keywords: ['electric', 'wiring', 'switch', 'socket', 'fuse', 'short circuit', 'power', 'light not working', 'bulb'],
    reply: "That sounds like an Electrician ⚡ job. Go to Browse and filter by 'Electrician' to find someone who can help.",
  },
  {
    keywords: ['furniture', 'wood', 'cabinet', 'door', 'carpentry', 'shelf', 'wardrobe'],
    reply: "Sounds like you need a Carpenter 🪚. Filter by 'Carpenter' on the Browse page.",
  },
  {
    keywords: ['paint', 'wall color', 'painting', 'wallpaper'],
    reply: "A Painter 🎨 should sort that out. You can find one by filtering Browse by 'Painter'.",
  },
  {
    keywords: ['ac', 'air conditioner', 'cooling', 'not cooling', 'gas refill'],
    reply: "Sounds like an AC Repair ❄️ issue. Filter the Browse page by 'AC Repair' to find a technician.",
  },
  {
    keywords: ['pest', 'cockroach', 'termite', 'insect', 'rat', 'mosquito'],
    reply: "That's a job for Pest Control 🐛. Filter Browse by 'Pest Control' to get this handled.",
  },
  {
    keywords: ['clean', 'cleaning', 'deep clean', 'maid', 'housekeeping'],
    reply: "Sounds like you need Cleaning 🧹 services. Filter Browse by 'Cleaning' to find someone.",
  },
  {
    keywords: ['fridge', 'refrigerator', 'washing machine', 'microwave', 'appliance'],
    reply: "That's an Appliance Repair 🔌 job. Filter Browse by 'Appliance Repair' to find a technician.",
  },
]

const fallbackReply =
  "I'm not totally sure about that one. You can find more details by browsing our Browse page, checking My Bookings, or describing the specific problem you're facing and I'll try to point you to the right professional."

export function getChatbotReply(userMessage: string): string {
  const text = userMessage.toLowerCase()

  for (const rule of rules) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return rule.reply
    }
  }

  return fallbackReply
}