# **CaseBox Utility – Complete Development and Implementation Summary**

This is the consolidated specification following the latest updates to the credit system, subscription plans, electricity rewards, payment integration and productivity tools.

The project must maintain **two separate websites and codebases**, with a shared customer-credit experience through a secure integration.

## **1. Overall project architecture**

There are two separate applications.

**Project 1: CaseBox Utility – Electricity**

Existing website and repository

- Website: [https://casebox-utility.online/](https://casebox-utility.online/?utm_source=chatgpt.com)
- Vercel project: `casebox-utility`
- Local repository: `C:\Users\HP\Desktop\Sites\casebox-utility`
- Electricity purchases, payment verification, token references and token alerts.

**Project 2: CaseBox Utility Tools**

New website and separate repository

- Local root: `C:\Users\HP\Desktop\Casebox Utility Tools`
- Converter folder: `C:\Users\HP\Desktop\Casebox Utility Tools\Converter`
- Separate Vercel project.
- Contains converters, QR generator, GIF creator, video generator, Text to Speech, Note Maker, wallet and subscriptions.

**Hosting arrangement**

| Component                            | Hosting                                                 |
| ------------------------------------ | ------------------------------------------------------- |
| Electricity website frontend/backend | Existing configuration                                  |
| Utility Tools frontend               | Vercel                                                  |
| Utility Tools processing backend     | InterServer Linux VPS                                   |
| Database                             | To be confirmed after repository and VPS audit          |
| Temporary processing files           | Temporary storage, automatically deleted after 24 hours |

The two websites must not be merged. The new tools website must not modify the existing electricity website's production configuration.

## **2. Unified credit and token system**

The new website will use one unified credit wallet.

There should be no separate wallets for ordinary tools, premium tools, AI tools, or other categories.

### **Credit sources**

The wallet must support the following credit allocations:

1. Free account credits.
2. Subscription base credits.
3. Subscription bonus credits.
4. Electricity purchase reward credits.
5. Purchased credit top-ups.
6. Authorised administrative credit adjustments.

Although the customer sees one balance, the backend must retain individual credit allocation records.

Each allocation should record:

- Credit source.
- Number of credits allocated.
- Allocation date.
- Expiry date.
- Transaction or payment reference.
- Credits consumed.
- Remaining credits.
- Allocation status.

### **Credit consumption rules**

- Use the earliest-expiring credits first.
- Deduct credits on successful operations.
- Failed or cancelled operations must not permanently consume credits.
- Use atomic credit deductions to prevent simultaneous requests from overspending.
- Prevent duplicate deductions caused by repeated clicks, browser refreshes, API retries or processing queue retries.
- Do not allow negative balances.
- Maintain a transaction ledger for every credit addition, deduction, refund and adjustment.

### **3. Revised subscription plans**

The exchange rate is fixed at:

\\[ \\$1 = ₦1,380 = 200\text{ credits} \\]

| Account  | Monthly price | Base credits | Bonus | Total credits |
| -------- | ------------- | ------------ | ----- | ------------- |
| Free     | ₦0            | 200          | —     | **200**       |
| Starter  | $1 / ₦1,380   | 200          | 200   | **400**       |
| Basic    | $2 / ₦2,760   | 400          | 200   | **600**       |
| Standard | $3 / ₦4,140   | 600          | 200   | **800**       |
| Advanced | $4 / ₦5,520   | 800          | 200   | **1,000**     |
| Student  | $5 / ₦6,900   | 1,000        | 200   | **1,200**     |
| Pro      | $10 / ₦13,800 | 2,600        | 200   | **2,800**     |

Implementation requirements:

- Create subscription management for all six paid plans and the free plan.
- Support subscription purchases and renewals.
- Allocate the correct base credits and 200-credit bonus upon successful payment.
- Record each allocation separately in the ledger.
- Prevent duplicate credit allocations from repeated payment notifications.
- Track subscription status, billing period, renewal date and payment reference.
- Provide subscription upgrade, downgrade and cancellation handling.

The expiry rules for subscription credits should be configurable and confirmed separately rather than assumed.

## **4. Revised productivity tool credit tariffs**

These are the latest specified charges.

### **A. Image and OCR tools**

| Service                         | Credits |
| ------------------------------- | ------- |
| Image → Text (OCR)              | 8       |
| Image → Word / Excel / Document | 10      |
| JPEG/PNG/JPG → Text             | 8       |

### **B. Image format conversion**

| Service    | Credits |
| ---------- | ------- |
| JPEG → PNG | 1       |
| PNG → JPG  | 1       |
| HEIC → JPG | 2       |
| SVG → PNG  | 2       |

### **C. Image and document conversion**

| Service     | Credits |
| ----------- | ------- |
| JPG → PDF   | 1       |
| TIFF → PDF  | 2       |
| PDF → JPG   | 3       |
| Word → JPG  | 4       |
| Excel → JPG | 4       |

### **D. Document conversion**

| Service     | Credits |
| ----------- | ------- |
| Word → PDF  | 3       |
| PDF → Excel | 6       |
| PDF → CSV   | 6       |
| PDF → Text  | 3       |
| HTML → PDF  | 3       |
| PDF → HTML  | 4       |

### **E. PDF and data tools**

| Service    | Credits |
| ---------- | ------- |
| Merge PDF  | 2       |
| Split PDF  | 2       |
| CSV → JSON | 1       |

### **F. Additional productivity tools**

**QR Code Generator**

# **15**

Credits per session

**GIF Creator**

# **30**

Credits per session

**Merged Images to Video Generator**

# **15**

Credits per session

**Text to Speech**

# **4**

Credits per session

**Note Maker**

# **4**

Credits per session

**Important charging rule:** All listed prices are per operation or session, as specified. Do not introduce additional charges based on the number of uploaded files, pages, images, file size or duration without approval.

The backend must manage the tariffs. Customers must not be able to change the cost by manipulating frontend requests.

## **5. Electricity purchase reward integration**

This is the connection between the existing electricity website and the new Utility Tools website.

### **Intended customer journey**

1. **Customer purchases electricity**

   Customer buys an electricity token through the existing CaseBox Utility website.
2. **Payment is verified**

   The existing payment system verifies the successful Flutterwave transaction.
3. **Unique transaction reference is generated**

   The purchase receives a reference beginning with `CBX-CIE-`.
4. **Customer submits the reference**

   The customer submits the reference through the existing token-alert process.
5. **Server verifies eligibility**

   The backend checks the actual electricity purchase record, payment status, reference and reward eligibility.
6. **Reward is transferred**

   The electricity backend securely communicates with the Utility Tools backend.
7. **Credits are added to the unified wallet**

   The reward is recorded as an electricity-reward allocation in the customer's account.

### **Security and transaction requirements**

- Never trust a reference merely because a customer enters it.
- Verify references against the authoritative electricity purchase records.
- Ensure the electricity transaction was successfully paid.
- Prevent one reference from being redeemed more than once.
- Use secure server-to-server authentication or signed events.
- Keep a permanent record of the reference and the resulting credit allocation.
- Make reward processing idempotent so repeated webhook calls cannot generate duplicate credits.
- Associate the reward with the correct Utility Tools customer account.

### **Electricity reward expiry policy**

The earlier design also included a rule that adding electricity reward credits would extend the expiry of eligible unused credit allocations, including the free 200 credits and other paid credits, by another 32 days.

The implementation should preserve the allocation history and must not:

- Restore already consumed credits.
- Revive expired credits.
- Duplicate existing balances.
- Erase the original allocation or expiry records.

**However, three reward settings still require confirmation:**

| Setting                                    | Current status                                                              |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| Reward amount per electricity purchase     | Not finalised                                                               |
| Reward eligibility trigger                 | Requires confirmation                                                       |
| Reward expiry duration                     | Previously discussed as 32 days; latest X-day wording requires confirmation |
| Extension of eligible unused credit expiry | Previously discussed; should be confirmed as continuing policy              |

The eligibility trigger is particularly important: an earlier design linked rewards to commission actually received, while the more recent description says customers earn credits whenever they buy electricity. These are not necessarily the same event.

## **6. Flutterwave payment integration**

Flutterwave Online Payment is the default payment provider for Utility Tools.

The existing electricity website should be used as the implementation reference.

### **Payment functionality to implement**

- Credit top-ups.
- Monthly subscription payments.
- USD and NGN payment support, subject to the merchant account's capabilities.
- Payment initialisation.
- Unique payment references.
- Server-side payment verification.
- Webhook signature verification.
- Successful, failed and cancelled payment handling.
- Duplicate payment protection.
- Idempotent credit allocation.
- Payment and transaction history.

### **Pricing equivalence**

| USD   | NGN     | Credits |
| ----- | ------- | ------- |
| $0.50 | ₦690    | 100     |
| $1    | ₦1,380  | 200     |
| $2    | ₦2,760  | 400     |
| $3    | ₦4,140  | 600     |
| $5    | ₦6,900  | 1,000   |
| $10   | ₦13,800 | 2,000   |

These are illustrative top-up amounts, not a final approved list of purchasable bundles.

**Security requirements**

- Keep secret keys on the server.
- Do not expose payment credentials in frontend code.
- Do not trust payment success messages from the browser.
- Verify all payments directly with Flutterwave.
- Do not modify the existing electricity website's live Flutterwave configuration.
- Give the new website its own payment callback URLs and configuration.

## **7. Customer dashboard and account management**

The new Utility Tools website should include a customer dashboard with the following features.

| Dashboard section  | Function                                            |
| ------------------ | --------------------------------------------------- |
| Credit balance     | Display the unified spendable balance               |
| Credit history     | Show additions, deductions, refunds and adjustments |
| Credit allocations | Show credit sources and expiry dates                |
| Subscription       | Display current plan and renewal information        |
| Top-ups            | Allow customers to purchase additional credits      |
| Processing history | Show completed and failed tool operations           |
| File history       | Display available recent outputs                    |
| Account settings   | Manage customer profile and account                 |
| Payment history    | Show subscription and top-up transactions           |

Customers should also be able to see how many credits an operation will cost before confirming it.

## **8. Backend processing and temporary file management**

The InterServer VPS will handle the resource-intensive processing operations.

### **Processing services**

The backend should support:

- OCR and document generation.
- Image format conversion.
- PDF processing.
- Word and Excel conversion.
- QR code generation.
- GIF creation.
- Video generation.
- Text to Speech.
- Note Maker processing, where server-side processing is required.

### **Processing architecture**

Use a queue-based processing system.

1. Customer selects a tool.
2. Backend checks available credits.
3. Backend validates the request.
4. Credits are reserved or deducted safely.
5. Processing job enters the queue.
6. Worker processes the request.
7. Successful operation finalises the credit deduction.
8. Failed operation releases or refunds the reserved credits.
9. Output is made available to the customer.
10. Temporary files are automatically deleted after 24 hours.

### **VPS considerations**

- Inspect existing VPS specifications before upgrading.
- Check CPU, RAM, disk space, running services and current resource consumption.
- Use separate workers for ordinary conversion and heavier GIF/video operations.
- Implement concurrency limits and job timeouts.
- Monitor processing queues, memory usage and disk space.
- Avoid allowing a single heavy video or GIF job to exhaust the server.
- Keep processing files separate from permanent customer account and payment records.

The previously discussed four-slice VPS configuration was a planning recommendation, not a confirmed upgrade decision.

## **9. Database and API development**

The backend needs a reliable data model covering at least the following entities:

| Database entity       | Purpose                                   |
| --------------------- | ----------------------------------------- |
| Users                 | Customer accounts                         |
| Subscriptions         | Plans, renewals and subscription status   |
| Credit wallets        | Customer spendable balance                |
| Credit ledger         | Every credit transaction                  |
| Credit allocations    | Source-specific balances and expiry       |
| Tool tariffs          | Configurable operation prices             |
| Processing jobs       | Job status and processing information     |
| Processing history    | Customer operation records                |
| Payments              | Flutterwave transactions                  |
| Electricity purchases | Verified electricity purchase references  |
| Electricity rewards   | Reward eligibility and redemption records |
| Webhook events        | Payment and reward event tracking         |
| Temporary files       | File references and deletion schedule     |

The final database structure should be determined after inspecting the existing repositories and VPS. Do not create duplicate user, wallet or payment records unnecessarily.

### **API endpoints to plan**

- Authentication and account management.
- Wallet balance and transaction history.
- Credit top-up initialisation and verification.
- Subscription management.
- Tool tariff retrieval.
- Processing job submission and status.
- File download and temporary file management.
- Electricity reward verification and allocation.
- Administrative credit adjustments.
- Payment and reward webhook handling.

## **10. Administration and monitoring**

An administrative dashboard should allow authorised administrators to:

- View customer accounts.
- View wallet balances.
- Inspect credit allocation and expiry.
- Adjust credits with a recorded reason.
- View subscription status.
- View payment transactions.
- Review electricity reward redemptions.
- Manage tool tariffs.
- Inspect processing jobs.
- Retry eligible failed jobs.
- Monitor failed payments and webhook events.
- Monitor VPS processing usage.

Every administrative credit adjustment must be logged.

## **11. Security and reliability requirements**

These requirements apply across the system:

- Secure authentication and authorisation.
- Server-side credit calculations.
- Server-side payment verification.
- Secure API authentication between the two websites.
- Webhook signature verification.
- Database transactions for wallet operations.
- Idempotency for payments, rewards and processing jobs.
- Rate limiting and request validation.
- File type and file-content validation.
- Temporary file access controls.
- Protection against duplicate reward redemption.
- Audit logs for financial and credit transactions.
- Backups of permanent data.
- No exposure of secret keys in frontend code.

## **12. Development and deployment sequence**

The work should be performed in stages to avoid disrupting the existing electricity website.

1. **Stage 1 – Read-only audit**
   - Inspect both repositories.
   - Inspect the existing Flutterwave implementation.
   - Identify the electricity purchase and token-alert workflows.
   - Inspect the existing credit/token implementation in Utility Tools.
   - Inspect the existing VPS configuration and installed services.
   - Identify database structures, authentication and API arrangements.
   - Identify reusable code and security weaknesses.

   No modifications
2. **Stage 2 – Architecture and database design**
   - Finalise the wallet and credit ledger.
   - Define subscription allocation and expiry rules.
   - Define tool tariffs.
   - Design electricity reward integration.
   - Design payment and webhook flows.
   - Design processing queue and temporary file management.
3. **Stage 3 – Unified wallet and subscription system**
   - Implement customer wallets.
   - Implement credit allocation and deduction.
   - Implement refunds and failed-job handling.
   - Implement all subscription plans.
   - Implement top-ups and payment history.
4. **Stage 4 – Productivity tool integration**
   - Implement all conversion tariffs.
   - Integrate QR Code Generator.
   - Integrate GIF Creator.
   - Integrate Merged Images to Video Generator.
   - Integrate Text to Speech.
   - Integrate Note Maker.
   - Connect every tool to the unified wallet.
5. **Stage 5 – Electricity reward integration**
   - Connect the electricity purchase reference system.
   - Verify `CBX-CIE-...` references.
   - Implement eligibility checks.
   - Implement reward allocation.
   - Implement duplicate redemption protection.
   - Implement the agreed expiry-extension policy.
6. **Stage 6 – Payment and backend processing**
   - Complete Flutterwave integration.
   - Configure secure VPS processing.
   - Implement processing queues.
   - Configure 24-hour temporary file deletion.
   - Implement monitoring and error handling.
7. **Stage 7 – Testing**
   - Test all tariffs.
   - Test subscription credit allocations.
   - Test wallet deductions and refunds.
   - Test simultaneous operations.
   - Test payment success and failure.
   - Test duplicate payment notifications.
   - Test electricity reward redemption.
   - Test expired credits.
   - Test processing failures and retries.
   - Test file deletion.
8. **Stage 8 – Deployment**
   - Configure the separate Vercel project.
   - Configure the VPS backend.
   - Configure production environment variables.
   - Configure payment callbacks and webhooks.
   - Run final end-to-end tests.
   - Deploy only after approval.

## **13. Outstanding decisions before implementation**

The tariffs and subscription amounts above are now the working specification. These are the remaining matters that should not be guessed.

**Confirm the remaining rules**

These decisions will determine the final wallet and electricity reward implementation.

**1. Electricity reward trigger**

Should rewards be granted immediately after a successful electricity purchase, or only after the corresponding commission has actually been received?



After every successful electricity purchase

Only after commission is received



**2. Electricity reward amount**

How many credits should an eligible electricity purchase earn?



Use a fixed number of credits per purchase

Calculate credits based on purchase amount or commission



**3. Electricity reward expiry**

How long should electricity reward credits remain valid?



32 days

Another duration



**4. Expiry extension**

Should adding an electricity reward extend the expiry of eligible unused free and paid credit allocations?



Yes, reset eligible unused credits to 32 days

No, only the new reward gets a fresh expiry



**5. Subscription credit expiry**

When should monthly subscription credits expire?



At the end of each subscription month

After 32 days

Another expiry policy

Confirmed. These decisions complete the outstanding expiry and electricity-reward rules for CaseBox Utility.

## **1. Final electricity reward rules**

| Setting              | Confirmed decision                                      |
| -------------------- | ------------------------------------------------------- |
| Reward trigger       | Every successful electricity purchase                   |
| Reward calculation   | Based on purchase amount or commission                  |
| Reward expiry        | 32 days                                                 |
| Expiry extension     | Yes                                                     |
| Extension applies to | Eligible unused free and paid credit allocations        |
| Extension period     | Reset to 32 days when a new electricity reward is added |

### **Reward processing workflow**

1. Customer successfully purchases electricity.
2. Electricity backend verifies the payment.
3. Backend retrieves the actual purchase amount and relevant commission information.
4. Backend calculates the customer's reward credits.
5. Backend sends the verified reward to the Utility Tools backend.
6. Utility Tools adds the reward to the customer's unified wallet.
7. The new reward receives a 32-day expiry.
8. Eligible unused credit allocations have their expiry reset to 32 days.
9. The system records the purchase reference, calculation, reward and expiry changes.

**Important:** The calculation method still needs a precise formula. The earlier commission-based model was:

- Electricity commission: 1.38% of the electricity purchase.
- Credit conversion: ₦6.90 commission = 1 credit.
- Equivalent result: 1 credit per ₦500 electricity purchase.

| Electricity purchase | Commission at 1.38% | Reward credits |
| -------------------- | ------------------- | -------------- |
| ₦10,000              | ₦138                | 20             |
| ₦20,000              | ₦276                | 40             |
| ₦40,000              | ₦552                | 80             |
| ₦50,000              | ₦690                | 100            |
| ₦60,000              | ₦828                | 120            |
| ₦75,000              | ₦1,035              | 150            |
| ₦80,000              | ₦1,104              | 160            |
| ₦100,000             | ₦1,380              | 200            |

This is the previously discussed formula, not yet a separately reconfirmed final formula. It can be used as the proposed calculation pending your approval.

## **2. Final credit expiry rules**

| Credit type                       | Expiry                                |
| --------------------------------- | ------------------------------------- |
| Free account credits              | 32 days                               |
| Subscription base credits         | 32 days                               |
| Subscription bonus credits        | 32 days                               |
| Electricity reward credits        | 32 days                               |
| Purchased top-up credits          | 32 days, unless you specify otherwise |
| Authorised administrative credits | Configurable                          |

When a new electricity reward is added:

- Reset eligible unused credit allocations to 32 days from the reward allocation date.
- Do not extend expired allocations.
- Do not restore consumed credits.
- Do not duplicate balances.
- Preserve the original allocation and expiry history for auditing.

## **3. Updated implementation status**

Rules confirmed

The following decisions are now established:

- Unified credit wallet.
- Subscription plans and credit allocations.
- Tool tariffs, including QR Code Generator, GIF Creator, video generator, Text to Speech and Note Maker.
- Electricity rewards after every successful purchase.
- Electricity reward validity of 32 days.
- Extension of eligible unused credits when a new electricity reward is received.
- Subscription credits valid for 32 days.
- Flutterwave payment integration.
- Separate electricity and Utility Tools applications.
- InterServer VPS processing backend.
- Temporary file retention of 24 hours.

**One remaining financial decision:** Should the reward formula be formally fixed at **1 credit per ₦500 electricity purchase (equivalent to a 1.38% commission converted at ₦6.90 per credit)**?



Submit decisions

**Final implementation principle:** The unified wallet, subscription plans, tariffs, payment processing and electricity reward integration must operate as one coherent credit system, while the electricity website and Utility Tools website remain separate applications. Start with the read-only audit; do not change live code, production settings, payment configuration or VPS services until the audit is reviewed and approved.
