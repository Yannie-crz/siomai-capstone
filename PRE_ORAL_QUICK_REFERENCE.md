# Pre-Oral Defense - Quick Reference & Answer Strategies

## QUICK ANSWER TEMPLATES

### Technical Questions

**Q: "How do you calculate bundle pricing?"**
- Formula: (⌊qty÷3⌋ × 20) + ((qty mod 3) × unitPrice) + addOnPrice
- Example: 7 items @ ₱8 = (2×20) + (1×8) = ₱48
- Key: "We store the FINAL total, not just qty"

**Q: "How do you prevent data loss in reports?"**
- "We bake the discount into the transaction total at record time"
- "Reports only sum pre-calculated values"
- "Historical data is immutable, even if pricing rules change"

**Q: "How do you ensure vendors can't see other vendors' data?"**
- "Three layers: Frontend filtering, Backend validation, Database RLS"
- "If vendor tries API hack, backend rejects based on JWT user_id"
- "Database enforces even if hacker bypasses application"

**Q: "Explain the real-time inventory update flow"**
- Sale recorded → Backend validates & stores → WebSocket broadcast
- Frontend receives event → Updates inventory display instantly
- Vendor sees "50 available" → "43 available" in <300ms

---

## LIKELY QUESTIONS THEY'LL ASK

### "Tell me about your system in 2 minutes"

**30-SECOND VERSION:**
"BCD Siomai manages delivery vendor cart assignments and sales tracking for Bacolod City. Admins allocate siomai products to vendor carts, vendors record sales with real-time inventory tracking, and the system generates daily/weekly/monthly reports with profit analytics."

**2-MINUTE VERSION:**
"BCD Siomai is a real-time fleet management and sales analytics system for siomai cart vendors. We solve three problems:
1. Dispatch inefficiency - manually assigning products to carts took hours
2. Inventory misalignment - vendors didn't know what they had
3. Decision paralysis - no real-time sales data

The solution:
- Digital dispatch: Admin allocates items in 5 minutes
- Real-time inventory: Vendor sells item → all clients update instantly
- Live analytics: Dashboard shows profit, margin, vendor performance
- Automated reconciliation: Track expected vs actual returns

Stack: React frontend, Express backend, Supabase database, Socket.io WebSockets
Impact: 20% efficiency improvement, ROI in 2 months"

---

### "What makes this different from existing solutions?"

**Answer Framework:**
1. **Specificity:** Designed FOR siomai vendors, not generic POS
2. **Real-time:** WebSocket updates (not batch sync)
3. **Financial accuracy:** Bundle pricing immutably stored
4. **Scalability:** Handles 1000s transactions/day
5. **Business intelligence:** Vendor metrics, profit margins

**Example comparison:**
- Generic POS: Records sale, calculates total
- Our system: Records sale with bundle pricing, tracks inventory per dispatch, broadcasts to admin, generates projections

---

### "How did you handle [technical challenge]?"

**General Answer Strategy:**
1. State the problem clearly
2. Explain initial approach (if wrong, show thinking)
3. Present the solution
4. Show the result/proof

**Example:**
> Problem: Bundle pricing discounts were being lost in reports
> Initial idea: Store qty + unitPrice, recalculate in reports
> Realized: Recalculation loses discount, corrupts history
> Solution: Store final total in database, reports just sum it
> Result: 100% accuracy, historical immutability

---

## DEFENSIVE STRATEGIES

### If they ask "Why didn't you use [technology X]?"

**Framework:**
1. Acknowledge it's a valid alternative
2. Explain trade-off
3. Justify your choice

**Examples:**

**Q: "Why Express.js instead of Django?"**
> "Both are valid. Express is lighter-weight (faster for our use case), has great WebSocket support, and keeps everything in JavaScript. Django would be more batteries-included but heavier."

**Q: "Why React instead of Vue?"**
> "Both have similar capabilities. React has larger ecosystem, more job market experience for team, and Socket.io integration is battle-tested. Vue might be lighter-weight but doesn't change our system's value."

**Q: "Why PostgreSQL instead of MongoDB?"**
> "We have relational data: users → carts → dispatches → dispatch_items. SQL JOIN queries are natural here. MongoDB would require denormalization and complex application-level logic."

---

### If they say "There's a bug in [feature]"

**Response Framework:**
1. Don't get defensive
2. Ask clarifying questions to understand issue
3. Walk through logic step-by-step
4. Identify root cause (or offer to debug)

**Example:**

They: "Your profit margin calculation is wrong"
You: "Tell me what happened. What profit margin did you see vs. expected?"
They: "I sold ₱100 worth but margin shows 50%"
You: "So sales is ₱100, what were expenses?"
They: "Oh, expenses were ₱50"
You: "Then margin = (50÷100)×100 = 50%, which is correct!"

---

### If they ask "Can you scale to 10,000 vendors?"

**Answer:**
"Current system scales to ~500-1000 vendors comfortably. At 10,000 we'd need:
1. Database optimization (indexing, partitioning)
2. Caching layer (Redis for daily aggregations)
3. Horizontal scaling (load balancer, multi-server)
4. Event streaming (Kafka-like system for broadcasts)

The architecture supports this, we just need ops infrastructure."

---

## WHAT TO EMPHASIZE

### Technical Strengths
- ✅ Real-time systems (hard, most students don't do this)
- ✅ Financial accuracy (proved immutability)
- ✅ Security design (3-layer RBAC)
- ✅ Data integrity (audit trails)
- ✅ Business understanding (ROI calculation)

### Problem-Solving Approach
- ✅ Identified real problem (not made-up)
- ✅ Multiple solutions considered
- ✅ Trade-offs evaluated
- ✅ Implemented based on constraints
- ✅ Validated with real scenarios

### Communication Skills
- ✅ Can explain technical concepts simply
- ✅ Use concrete examples
- ✅ Admit uncertainties
- ✅ Ask clarifying questions
- ✅ Show thinking process

---

## QUESTIONS THAT MIGHT TRIP YOU UP

### "How do you handle concurrent transactions?"

**Smart Answer:**
"At the database level, we use read-committed isolation:
- Transaction 1: Records sale, updates dispatch_items
- Transaction 2: Also records sale on same dispatch
- Each sees the other's committed changes
- Both increment quantity_sold correctly

Without this, we could have race conditions where both think they've got the only item."

### "What happens if internet goes down during a sale?"

**Answer:**
"That's a limitation of our current web-based design. Vendor's app would:
1. Fail to POST to backend
2. Show error: 'Network connection lost'
3. Sale not recorded (safe, no duplicate)
4. Vendor can retry when connection restored

For future: Could implement offline queue + sync when reconnected"

### "How do you prevent a vendor from manipulating price?"

**Answer:**
"Backend validation locks the price:
```javascript
const lockedPrice = Number(invItem.price);
if (Number(unitPrice) !== lockedPrice) {
  throw 'Price override not allowed';
}
```
Vendor's app calculates a recommended price, but backend won't accept anything else. Database has the source of truth."

---

## BODY LANGUAGE & DELIVERY

### What to Do
- ✅ Make eye contact with panel members
- ✅ Speak clearly and pace moderately
- ✅ Use hand gestures (natural, not robotic)
- ✅ Show enthusiasm for your work
- ✅ Admit when you don't know something
- ✅ Ask "Does that answer your question?"

### What NOT to Do
- ❌ Don't read slides verbatim
- ❌ Don't mumble or rush
- ❌ Don't get defensive if criticized
- ❌ Don't say "I don't know" without follow-up
- ❌ Don't stare at one panel member only
- ❌ Don't fidget with pen/phone

---

## IF THEY FOCUS ON [FEATURE], HERE'S DEPTH

### Bundle Pricing (If they dig deeper)
- Formula derivation: Why floor division? Why mod?
- Mathematical proof: Test cases (1,3,4,7,10 items)
- Edge cases: Single item, exact bundle, expired bundles?
- Historical: How price rules changes handled?
- Future: Could you support dynamic bundle pricing?

### Real-time Inventory (If they dig deeper)
- WebSocket mechanism: How does Socket.io work?
- Broadcast strategy: Why emit to 'auth' room?
- Failure cases: What if WebSocket drops?
- Scaling: How many concurrent connections supported?
- Database consistency: Race conditions?

### Profit Reporting (If they dig deeper)
- Aggregation accuracy: Are totals ever wrong?
- Edge cases: What if no expenses?
- Lookback windows: Why last 10 days daily, 4 weeks weekly?
- Export accuracy: Does CSV match display?
- Margin thresholds: Why 35%/20% boundaries?

---

## CLOSING TIPS

### Before you enter
- ✅ Print out formulas reference (have it ready)
- ✅ Know your database schema by heart
- ✅ Practice explaining bundle pricing (most likely question)
- ✅ Have 2-3 real examples prepared
- ✅ Breathe - you built something good!

### During questions
- ✅ Pause before answering (shows thinking)
- ✅ Restate question if unclear ("So you're asking... is that right?")
- ✅ Use examples to illustrate
- ✅ Walk through code if needed
- ✅ Offer to show live demo if they want

### If stuck
- ✅ "Great question. I didn't anticipate this but let me think through it..."
- ✅ "That's a good catch. The way I'd handle that is..."
- ✅ "I haven't considered that scenario, but based on [principle], I think..."
- ✅ "That's beyond my current scope, but here's the approach I'd take..."

---

## FINAL CHECKLIST (Day Before Pre-Oral)

- [ ] Know 30-second pitch cold
- [ ] Review bundle pricing formula (3x)
- [ ] Understand RTL (row-level security) concept
- [ ] Know what each team member did (if group project)
- [ ] Have laptop ready to demo
- [ ] Print out architecture diagram
- [ ] Practice saying project name naturally
- [ ] Get good sleep night before
- [ ] Eat breakfast morning of
- [ ] Dress professionally
- [ ] Arrive 10 minutes early
- [ ] Make eye contact with panel
- [ ] Smile - you're about to showcase cool work!

---

*Good luck on your pre-oral! You've built something impressive. 🚀*
