export const stages = [
  {
    id: 'discovery',
    name: 'Discovery',
    description:
      'The agent finds a service, compares offers and records what the user wants to buy.',
    codeGroups: {
      'Discovery substrates (D)': {
        D1: 'Agents discover services through structured capability descriptions.',
        D2: 'Identity and delegation data inform service discovery.',
        D3: 'Past interactions help agents rank services.',
      },
      'Intent-binding primitives (B)': {
        B1: 'Service responses bind payment terms to requests.',
        B2: 'Delegation ties payments to identities and sessions.',
      },
    },
  },
  {
    id: 'authorization',
    name: 'Authorization',
    description: 'A wallet or issuer checks who can spend, how much and under what conditions.',
    codeGroups: {
      'Authorization carriers (A)': {
        A1: 'Smart contracts enforce delegated permissions.',
        A2: 'Token allowances or approvals authorize spending.',
        A3: 'Programmable wallets validate operations before execution.',
      },
      'Policy expressiveness (E)': {
        E1: 'Policies restrict which actions agents may perform.',
        E2: 'Policies limit parameters for each transaction.',
        E3: 'Policies depend on context or past activity.',
      },
    },
  },
  {
    id: 'execution',
    name: 'Execution',
    description: 'The payment system submits the transfer, pays fees and settles the funds.',
    codeGroups: {
      'Settlement paths (S)': {
        S1: 'Each payment settles directly on the blockchain.',
        S2: 'Off-chain payments settle later on-chain.',
      },
      'Submission and fee orchestration (O)': {
        O1: 'Clients sign, submit, and fund their transactions.',
        O2: 'Bundlers submit operations for smart contract wallets.',
        O3: 'Facilitators submit transfers using off-chain signatures.',
      },
      'Access-gating evidence (G)': {
        G1: 'On-chain payment confirmation unlocks service access.',
        G2: 'Off-chain payment updates unlock service access.',
        G3: 'Verifiable proofs or attestations unlock service access.',
      },
    },
  },
  {
    id: 'accounting',
    name: 'Accounting',
    description:
      'The parties reconcile receipts and check whether the seller delivered what the buyer paid for.',
    codeGroups: {
      'Verification evidence (V)': {
        V1: 'Blockchain transaction records prove payment.',
        V2: 'Service receipts or logs record payment events.',
      },
      'Service-payment coupling (C)': {
        C1: 'Confirmed payments trigger service execution.',
        C2: 'Later reviews link payments to service outcomes.',
        C3: 'Protocol rules make payment and delivery interdependent.',
      },
    },
  },
] as const

export const lifecycleCodes = new Map(
  stages.flatMap(({ codeGroups }) =>
    Object.values<Record<string, string>>(codeGroups).flatMap((codes) => Object.entries(codes)),
  ),
)

export const layers = [
  {
    id: 'L1',
    name: 'Intent & orchestration',
    description:
      'An agent interprets the request and proposes a purchase. It cannot approve the payment on its own.',
  },
  {
    id: 'L2',
    name: 'Control & authorization',
    description:
      'Identity checks, signed approvals and wallet rules determine whether the payment can proceed.',
  },
  {
    id: 'L3',
    name: 'Settlement',
    description: 'A bank, card network or blockchain transfers funds and records the result.',
  },
] as const

export const categories = {
  'service-specified': 'Service-specified payments',
  'owner-specified': 'Owner-specified payments',
  'identity-augmented': 'Identity checks',
  'execution-infra': 'Payment infrastructure',
  'cross-stage': 'Cross-stage verification',
  primitives: 'Token approvals',
  'imf-commerce': 'Commerce',
  'imf-auth': 'Mandates and wallet controls',
  'imf-rails': 'Payment networks',
}

type Stage = (typeof stages)[number]['id']
type Layer = (typeof layers)[number]['id']
export type Role = 'primary' | 'partial'
export type Category = keyof typeof categories

export type Protocol = {
  id: string
  name: string
  fullName?: string
  category: Category
  zhang?: string
  imf?: string
  originalSources: { title: string; href: string }[]
  variants: string
  summary: string
  limitation: string
  placements: {
    layer: Layer | null
    stage: Stage
    strength: Role
    note: string
  }[]
}

function primary(layer: Layer, stage: Stage, note: string) {
  return { layer, stage, strength: 'primary' as const, note }
}

function partial(layer: Layer | null, stage: Stage, note: string) {
  return { layer, stage, strength: 'partial' as const, note }
}

export function coverage(protocol: Protocol, axis: Stage | Layer, showPartial: boolean) {
  const roles = protocol.placements.filter(({ layer, stage }) => axis === layer || axis === stage)
  if (roles.some(({ strength }) => strength === 'primary')) return 'primary'
  if (roles.length && showPartial) return 'partial'
  return null
}

export const protocols: Protocol[] = [
  {
    id: 'x402',
    name: 'x402',
    category: 'service-specified',
    zhang: 'Table 1 [53]',
    imf: 'Layer 1 and table 2',
    originalSources: [
      {
        title: 'x402: An open standard for internet-native payments',
        href: 'https://www.x402.org/x402-whitepaper.pdf',
      },
    ],
    variants: 'B1, A2, E2, S1, O3, G1, V1, C1',
    summary:
      'A server sends the price and payment terms in an HTTP 402 response. The client signs a stablecoin payment, and a facilitator submits it to the blockchain.',
    limitation:
      "A transfer can still fail after the facilitator verifies the signature. The server risks delivering the service before settlement. The payment request also lacks a field for the user's spending mandate.",
    placements: [
      primary(
        'L1',
        'discovery',
        'The server tells the client what to pay and which payment methods it accepts.',
      ),
      partial(
        'L2',
        'authorization',
        'The facilitator checks a signed transfer approval. The wallet must track any ongoing spending limits.',
      ),
      primary('L3', 'execution', 'The facilitator submits the transfer and pays the network fee.'),
      partial(
        'L3',
        'accounting',
        'A transaction hash proves the transfer. It cannot prove that the server delivered the service.',
      ),
    ],
  },
  {
    id: 'mpp',
    name: 'MPP',
    category: 'service-specified',
    zhang: 'Table 1 [54]',
    originalSources: [
      {
        title: 'Machine Payments Protocol (Stripe documentation)',
        href: 'https://docs.stripe.com/payments/machine/mpp',
      },
    ],
    variants: 'B1, A2, E2, S1/S2, G1/G2, V1/V2, C1',
    summary:
      'Stripe and Tempo designed the Machine Payments Protocol for card and stablecoin payments. A client can pay per request or use signed vouchers for a session.',
    limitation:
      'The wallet or card issuer sets spending rules. A receipt confirms payment but cannot prove that the provider ran the requested computation.',
    placements: [
      primary('L1', 'discovery', 'The service lists its payment options in an HTTP 402 challenge.'),
      partial(
        'L2',
        'authorization',
        'The client supplies a limited payment token or a signed session voucher.',
      ),
      primary(
        'L3',
        'execution',
        'The service can charge a card or settle on a blockchain. A voucher session needs two on-chain transactions.',
      ),
      partial(
        'L3',
        'accounting',
        'The service sends a Payment-Receipt header. The payment network keeps its own record.',
      ),
    ],
  },
  {
    id: 'vaziry',
    name: 'Vaziry et al.',
    category: 'service-specified',
    zhang: 'Table 1 [21]',
    originalSources: [
      {
        title:
          'Vaziry et al. (2025), Towards multi-agent economies: Enhancing the A2A protocol with ledger-anchored identities and x402 micropayments for AI agents',
        href: 'https://arxiv.org/abs/2507.19550',
      },
    ],
    variants: 'D1/D2, B1, E1/E2, S1, O1, G1, V1, C1',
    summary:
      'Vaziry and colleagues extend the Agent2Agent protocol with identities on a shared ledger and direct x402 payments between agents.',
    limitation:
      'The client must manage network fees and transaction numbers. Identity checks alone cannot enforce a running budget or verify delivery.',
    placements: [
      primary(
        'L1',
        'discovery',
        'Agents find services through Agent2Agent and obtain prices through x402.',
      ),
      partial('L2', 'authorization', "Agents check each other's identities against the ledger."),
      primary(
        'L3',
        'execution',
        'The client submits the x402 transfer directly to the blockchain.',
      ),
      partial('L3', 'accounting', 'The ledger links transfers to registered agent identities.'),
    ],
  },
  {
    id: 'skyfire',
    name: 'Skyfire',
    category: 'service-specified',
    zhang: 'Table 1 [51]',
    originalSources: [{ title: 'Skyfire', href: 'https://skyfire.xyz/' }],
    variants: 'D2, B1, A2, E2, S1, O3, V2, C1',
    summary:
      'Skyfire runs a directory of paid services. Its KYAPay tokens let agents identify themselves and pay a provider.',
    limitation:
      'Both parties must trust the Skyfire directory. The payment can settle even if the provider fails to deliver.',
    placements: [
      primary(
        'L1',
        'discovery',
        'The directory lists providers and the addresses of their paid services.',
      ),
      partial(
        'L2',
        'authorization',
        'Skyfire checks agent credentials and limits what each token permits.',
      ),
      primary('L3', 'execution', 'Skyfire processes the payment once it verifies the token.'),
      partial('L3', 'accounting', 'Receipts link payments to agent identities.'),
    ],
  },
  {
    id: 'agent-pay',
    name: 'Agent Pay',
    fullName: 'Mastercard Agent Pay',
    category: 'service-specified',
    zhang: 'Table 1 [20]',
    imf: 'Layer 1 and box 1',
    originalSources: [
      {
        title: 'Mastercard Agent Pay (developer documentation; sign-in required)',
        href: 'https://developer.mastercard.com/mastercard-checkout-solutions/documentation/use-cases/agent-pay/',
      },
      {
        title: 'Mastercard Agent Pay (launch announcement)',
        href: 'https://investor.mastercard.com/investor-news/investor-news-details/2025/Mastercard-Unveils-Agent-Pay-Pioneering-Agentic-Payments-Technology-to-Power-Commerce-in-the-Age-of-AI/default.aspx',
      },
    ],
    variants: 'A2, E2, S1 (Card), V2, C2',
    summary:
      'Mastercard issues payment tokens that let agents make card purchases within limits set by the issuer.',
    limitation:
      'The card network controls access. Fixed fees can make payments of a few cents impractical. Outsiders have limited access to network checks.',
    placements: [
      partial(
        'L2',
        'authorization',
        'The issuer checks spending limits and screens the transaction for fraud.',
      ),
      primary('L3', 'execution', 'Mastercard processes the transaction over its card network.'),
      partial(
        'L3',
        'accounting',
        'Card statements and network records support chargebacks and disputes.',
      ),
    ],
  },
  {
    id: 'erc4337',
    name: 'ERC-4337',
    category: 'owner-specified',
    zhang: 'Table 1 [55]',
    imf: 'Layer 3 and table 2',
    originalSources: [
      {
        title: 'ERC-4337 account abstraction documentation',
        href: 'https://docs.erc4337.io/index.html',
      },
    ],
    variants: 'A3, E2/E3, S1, O2, V1',
    summary:
      'ERC-4337 lets Ethereum smart wallets run their own approval rules. A bundler submits approved operations, and a paymaster can cover the fees.',
    limitation:
      "The wallet depends on bundlers and any paymaster it uses. The application must connect the user's request to the payment.",
    placements: [
      primary(
        'L2',
        'authorization',
        "The wallet checks each operation against the owner's rules in validateUserOp.",
      ),
      primary(
        'L3',
        'execution',
        'A bundler sends operations to the EntryPoint contract for execution.',
      ),
      partial(
        'L3',
        'accounting',
        'The blockchain records each operation but cannot confirm service delivery.',
      ),
    ],
  },
  {
    id: 'dimitrov',
    name: 'Dimitrov et al.',
    category: 'owner-specified',
    zhang: 'Table 1 [56]',
    originalSources: [
      {
        title:
          'Dimitrov and Prinz (2025), Leveraging AI agents for task automation in blockchain wallets with account abstraction',
        href: 'https://doi.org/10.1109/BCCA66705.2025.11229558',
      },
    ],
    variants: 'A3, E3, O2, V1',
    summary:
      "Dimitrov and colleagues put the owner's spending rules inside a smart wallet. The wallet checks each proposed payment against the task and prior spending.",
    limitation:
      'The wallet assumes the agent has already chosen a service. It cannot verify that the provider completed the work.',
    placements: [
      primary(
        'L2',
        'authorization',
        'The wallet checks the task and the remaining budget before approval.',
      ),
      partial('L3', 'execution', 'ERC-4337 bundlers submit approved payments.'),
      partial('L3', 'accounting', 'The blockchain records wallet decisions and transfers.'),
    ],
  },
  {
    id: 'gorzny',
    name: 'Gorzny et al.',
    category: 'owner-specified',
    zhang: 'Table 1 [57]',
    originalSources: [
      {
        title:
          'Gorzny et al. (2025), Account abstraction for enforcing blockchain-based AI agent non-functional requirements',
        href: 'https://doi.org/10.1109/REW66121.2025.00053',
      },
    ],
    variants: 'A3, E3, O2, V1',
    summary:
      'Gorzny and colleagues use smart accounts to limit how much an agent can spend, how often it can pay and when it can act.',
    limitation:
      'A payment can meet every wallet rule even when the agent chose a misleading listing or received an incorrect result.',
    placements: [
      primary(
        'L2',
        'authorization',
        'The account checks cumulative spending, payment frequency and time limits.',
      ),
      partial(
        'L3',
        'execution',
        'A bundler sends approved operations to the ERC-4337 EntryPoint contract.',
      ),
      partial('L3', 'accounting', 'The blockchain records which operations passed the checks.'),
    ],
  },
  {
    id: 'kite',
    name: 'Kite',
    fullName: 'Kite AI',
    category: 'identity-augmented',
    zhang: 'Table 1 [23]',
    originalSources: [
      {
        title:
          'Kite, From human-centric to agent-native: Building trustless payment infrastructure for agentic AI',
        href: 'https://kite.foundation/whitepaper',
      },
    ],
    variants: 'D2, B2, A3, E3, S2, G2, V1/V2',
    summary:
      'Kite separates user, agent and session keys. An agent can make repeated payments within a session and settle the balance later.',
    limitation:
      'The design depends on the Kite network. Evidence about performance in production and disputes across chains remains limited.',
    placements: [
      primary(
        'L1',
        'discovery',
        'The agent checks provider identities and records the limits of its task.',
      ),
      primary(
        'L2',
        'authorization',
        'Separate keys restrict each agent and session to the permissions the owner granted.',
      ),
      primary(
        'L3',
        'execution',
        'Parties exchange updates in a state channel and settle the balance on the Kite blockchain.',
      ),
      partial(
        'L3',
        'accounting',
        'Channel updates link the session to the final settlement record.',
      ),
    ],
  },
  {
    id: 'eip8004',
    name: 'ERC-8004',
    fullName: 'ERC-8004 / EIP-8004',
    category: 'identity-augmented',
    zhang: 'Table 1 [50]',
    imf: 'Layer 2 and table 2',
    originalSources: [
      { title: 'ERC-8004: Trustless agents', href: 'https://eips.ethereum.org/EIPS/eip-8004' },
    ],
    variants: 'D2/D3, A1, E3, V1, C2',
    summary:
      'ERC-8004 defines public registries for agent identities, reputation and validation results. Other agents can consult them before choosing a provider.',
    limitation:
      'A good reputation cannot guarantee delivery. A separate payment system must move the money.',
    placements: [
      primary(
        'L2',
        'discovery',
        "The buyer checks the provider's registered identity and reputation.",
      ),
      primary(
        'L2',
        'authorization',
        'An application can require a verified identity or a validation result before it permits an agent to act.',
      ),
      partial(
        'L2',
        'accounting',
        'The registries keep feedback and validation records after an interaction.',
      ),
    ],
  },
  {
    id: 'nanopayments',
    name: 'Nanopayments',
    fullName: 'Circle Nanopayments',
    category: 'execution-infra',
    zhang: 'Table 1 [58]',
    originalSources: [
      {
        title: 'Circle Nanopayments',
        href: 'https://www.circle.com/nanopayments#features',
      },
    ],
    variants: 'A2, S2, O3, G2, V1/V2',
    summary:
      'Circle groups small x402 stablecoin payments and settles the net balances in batches. Many requests can share a single network fee.',
    limitation: 'Both parties rely on a broker to track balances until the batch settles.',
    placements: [
      partial('L2', 'authorization', 'The broker checks the signature on each transfer approval.'),
      primary(
        'L3',
        'execution',
        'The broker calculates net balances and settles them on the blockchain.',
      ),
      partial(
        'L3',
        'accounting',
        'The broker keeps individual records. The blockchain records the batch.',
      ),
    ],
  },
  {
    id: 'tempo',
    name: 'Tempo',
    category: 'execution-infra',
    zhang: 'Table 1 [59]',
    originalSources: [{ title: 'Tempo', href: 'https://tempo.xyz/' }],
    variants: 'S2, G1, V1',
    summary:
      'Tempo is a blockchain for stablecoin payments. It supports payment sessions that track multiple charges before settlement.',
    limitation:
      'Other software must find providers, enforce spending permissions and verify delivery.',
    placements: [
      primary(
        'L3',
        'execution',
        'Tempo settles stablecoin transfers and balances from payment sessions.',
      ),
      partial('L3', 'accounting', 'The ledger provides evidence of each settled transfer.'),
    ],
  },
  {
    id: 'ravi',
    name: 'Ravi et al.',
    category: 'execution-infra',
    zhang: 'Table 1 [60]',
    originalSources: [
      {
        title:
          'Ravi (2026), Agentic payments: The just-in-time liquidity protocol and the future of value exchange',
        href: 'https://doi.org/10.36347/sjet.2026.v14i03.002',
      },
    ],
    variants: 'S1/S2, V1',
    summary:
      'Ravi and colleagues propose supplying funds at settlement time. Agents can make payments without reserving the full balance in advance.',
    limitation: 'If many agents request funds at once, the available liquidity may fall short.',
    placements: [
      primary(
        'L3',
        'execution',
        'The protocol supplies the funds when a payment is ready to settle.',
      ),
      partial(
        'L3',
        'accounting',
        'Ledger entries let the parties reconcile funding and settlement.',
      ),
    ],
  },
  {
    id: 'a402',
    name: 'A402',
    fullName: 'A402 by Li et al.',
    category: 'cross-stage',
    zhang: 'Table 1 [26]',
    originalSources: [
      {
        title:
          'Li et al. (2026), A402: Binding cryptocurrency payments to service execution for agentic commerce',
        href: 'https://arxiv.org/abs/2603.01179v2',
      },
    ],
    variants: 'B1, A1/A2, S2, G3, V2, C3',
    summary:
      'Li and colleagues designed Atomic Service Channels to link payment to delivery. A trusted execution environment verifies the result before the payment can settle.',
    limitation:
      'The prototype relies on hardware attestation. Both parties must trust the hardware that checks delivery.',
    placements: [
      partial('L1', 'discovery', 'The parties use HTTP 402 to agree on terms for the channel.'),
      partial(
        'L2',
        'authorization',
        'The parties reserve collateral and prepare signatures that require a secret to complete.',
      ),
      primary(
        'L3',
        'execution',
        'The channel uses Schnorr adaptor signatures and a hardware check to release funds.',
      ),
      primary(
        'L3',
        'accounting',
        'The payment can only become final when the trusted environment delivers the verified result.',
      ),
    ],
  },
  {
    id: 'acharya',
    name: 'Acharya et al.',
    category: 'cross-stage',
    zhang: 'Table 1 [27]',
    imf: 'Mitigation strategies',
    originalSources: [
      {
        title:
          'Acharya (2025), Secure autonomous agent payments: Verifying authenticity and intent in a trustless environment',
        href: 'https://arxiv.org/abs/2511.15712',
      },
    ],
    variants: 'B2, A1, E2/E3, G3, V1, C3',
    summary:
      "Acharya and colleagues link the user's approved instructions to a payment through a cryptographic proof. A smart contract checks that proof before releasing the funds.",
    limitation:
      'Proof verification takes extra computation. Misleading instructions can still influence the agent before the user approves the plan.',
    placements: [
      primary(
        'L1',
        'discovery',
        'A structured request records the task and the limits the user approved.',
      ),
      primary(
        'L2',
        'authorization',
        "The verifier checks the agent's proposal against those limits.",
      ),
      primary('L3', 'execution', 'The contract releases funds only when the proof passes.'),
      primary(
        'L3',
        'accounting',
        'The ledger links the completed transfer to the original instructions.',
      ),
    ],
  },
  {
    id: 'eip2612-permit2',
    name: 'Permit2',
    fullName: 'EIP-2612 / Permit2',
    category: 'primitives',
    zhang: 'Sections 4.2 and 4.3 [62, 64]',
    originalSources: [
      {
        title: 'ERC-2612: Permit extension for EIP-20 signed approvals',
        href: 'https://eips.ethereum.org/EIPS/eip-2612',
      },
      {
        title: 'Permit2 overview',
        href: 'https://docs.uniswap.org/contracts/permit2/overview',
      },
    ],
    variants: 'A2, E2, O3, V1',
    summary:
      'EIP-2612 and Permit2 let token owners sign ERC-20 approvals off-chain. A facilitator can submit the approval and pay the network fee.',
    limitation:
      'The spender can receive more authority than the wallet displays if the wallet omits the scope of the approval.',
    placements: [
      primary(
        'L2',
        'authorization',
        'The signature limits the spender, token amount and validity period. A nonce prevents reuse.',
      ),
      partial(
        'L3',
        'execution',
        'The token or Permit2 contract checks the approval when the facilitator submits it.',
      ),
      partial(
        null,
        'accounting',
        'The comparison counts the on-chain record as payment evidence but assigns no IMF layer to this accounting role.',
      ),
    ],
  },
  {
    id: 'ucp',
    name: 'UCP',
    category: 'imf-commerce',
    imf: 'Introduction and table 2',
    originalSources: [
      {
        title: 'Universal Commerce Protocol specification',
        href: 'https://ucp.dev/latest/specification/overview/',
      },
    ],
    variants: 'D1, B1/B2, V2 (Order)',
    summary:
      "Google's Universal Commerce Protocol defines how agents browse catalogs, compare offers, prepare checkout and track orders. An external payment provider settles the purchase.",
    limitation:
      'A merchant can supply inaccurate product details even when its listing follows the protocol.',
    placements: [
      primary('L1', 'discovery', 'The agent compares products and offers, then prepares a cart.'),
      partial(
        'L2',
        'authorization',
        'Checkout passes the cart for approval and can include an AP2 mandate.',
      ),
      partial(
        'L2',
        'accounting',
        'The merchant reports order and delivery updates after checkout.',
      ),
    ],
  },
  {
    id: 'acp',
    name: 'ACP',
    fullName: 'ACP by OpenAI and Stripe',
    category: 'imf-commerce',
    imf: 'Table 2 and box 1',
    originalSources: [
      {
        title: 'Agentic Commerce Protocol specification',
        href: 'https://www.agenticcommerce.dev/docs',
      },
    ],
    variants: 'D1, B1, A2 (SPT), E2, V2, C2',
    summary:
      'OpenAI and Stripe developed the Agentic Commerce Protocol for checkout in a conversation. The retailer remains the merchant of record.',
    limitation:
      'Stripe controls the payment tokens. Card fees can make small purchases expensive, and misleading prompts can influence the cart before checkout.',
    placements: [
      primary('L1', 'discovery', 'The agent exchanges product and cart details with the merchant.'),
      partial(
        'L2',
        'authorization',
        'A Stripe Shared Payment Token can limit the seller, currency, amount and expiry.',
      ),
      partial('L3', 'execution', "The merchant's payment processor charges the card."),
      partial(
        'L3',
        'accounting',
        'The processor records a transaction reference. Card network records support disputes.',
      ),
    ],
  },
  {
    id: 'mcp',
    name: 'MCP',
    category: 'imf-commerce',
    imf: 'Introduction, layer 1 and table 2',
    originalSources: [
      {
        title: 'Model Context Protocol specification',
        href: 'https://modelcontextprotocol.io/specification/2025-11-25',
      },
    ],
    variants: 'D1',
    summary:
      'The Model Context Protocol lets agents find and call tools on external servers. These tools can expose merchant catalogs or payment services.',
    limitation:
      'A server can return a false price or payee address. Separate systems must check spending limits and settle payments.',
    placements: [
      primary(
        'L1',
        'discovery',
        'Servers describe their tools and the information each tool needs.',
      ),
    ],
  },
  {
    id: 'a2a',
    name: 'A2A',
    fullName: 'A2A Protocol',
    category: 'imf-commerce',
    imf: 'Introduction, layer 1 and table 2',
    originalSources: [
      {
        title: 'Agent2Agent protocol specification',
        href: 'https://a2a-protocol.org/latest/specification/',
      },
    ],
    variants: 'D1',
    summary:
      'The Agent2Agent protocol lets agents from different providers find one another, exchange plans and delegate tasks.',
    limitation:
      'A forged Agent Card can mislead another agent. Payments require a separate protocol such as AP2 or x402.',
    placements: [
      primary(
        'L1',
        'discovery',
        'An Agent Card tells other agents which tasks a provider supports and how to contact it.',
      ),
    ],
  },
  {
    id: 'ap2',
    name: 'AP2',
    category: 'imf-auth',
    imf: 'Introduction, layer 2 and table 2',
    originalSources: [
      {
        title: 'Agent Payments Protocol specification',
        href: 'https://ap2-protocol.org/ap2/specification/',
      },
    ],
    variants: 'B2, A1/A2, E2/E3, V2, C2',
    summary:
      'The Agent Payments Protocol uses signed checkout and payment mandates to record what a user authorizes an agent to buy. It can work with cards, bank transfers or stablecoins.',
    limitation:
      'A signature protects the approved terms. A misleading prompt can still change the cart before signing. An x402 transfer has no dedicated field for the mandate.',
    placements: [
      partial(
        'L1',
        'discovery',
        'The checkout mandate records the cart or purchase terms the agent negotiated.',
      ),
      primary(
        'L2',
        'authorization',
        'The verifier checks agent credentials and the scope of each signed mandate.',
      ),
      partial(
        'L3',
        'execution',
        'A payment network or an extension such as x402 transfers the funds.',
      ),
      partial(
        'L2',
        'accounting',
        'Signed checkout and payment receipts provide evidence for disputes.',
      ),
    ],
  },
  {
    id: 'oauth-oidc',
    name: 'OAuth / OIDC',
    fullName: 'OAuth 2.0 / OIDC',
    category: 'imf-auth',
    imf: 'Layer 2 and table 2',
    originalSources: [
      {
        title: 'RFC 6749: The OAuth 2.0 authorization framework',
        href: 'https://www.rfc-editor.org/rfc/rfc6749',
      },
      {
        title: 'OpenID Connect Core 1.0',
        href: 'https://openid.net/specs/openid-connect-core-1_0.html',
      },
    ],
    variants: 'E1/E2',
    summary:
      'OpenID Connect verifies identity. OAuth 2.0 lets a user or organization grant an agent limited access to a service.',
    limitation:
      'An access token alone cannot enforce a cumulative budget or tie permission to one specific transfer.',
    placements: [
      primary(
        'L2',
        'authorization',
        "The service checks the agent's identity and which actions the access token permits.",
      ),
    ],
  },
  {
    id: 'erc6900',
    name: 'ERC-6900',
    category: 'imf-auth',
    imf: 'Layer 2 and table 2',
    originalSources: [
      {
        title: 'ERC-6900: Modular smart contract accounts',
        href: 'https://eips.ethereum.org/EIPS/eip-6900',
      },
    ],
    variants: 'A3, E3, O2, V1',
    summary:
      'ERC-6900 defines modules for Ethereum smart accounts. Owners can add spending limits, rules for permitted recipients and temporary session keys.',
    limitation:
      'Revoking a session key takes time on the blockchain. The wallet cannot inspect the conversation that led to the payment.',
    placements: [
      primary(
        'L2',
        'authorization',
        'Modules check the amount, frequency and recipient of each payment.',
      ),
      partial(
        'L3',
        'execution',
        'An ERC-4337 EntryPoint contract and account modules execute approved operations.',
      ),
      partial('L3', 'accounting', 'The blockchain records account activity and transfers.'),
    ],
  },
  {
    id: 'erc1812',
    name: 'ERC-1812',
    category: 'imf-auth',
    imf: 'Layer 2 and table 2',
    originalSources: [
      {
        title: 'ERC-1812: Ethereum verifiable claims',
        href: 'https://eips.ethereum.org/EIPS/eip-1812',
      },
    ],
    variants: 'A1/A2, E2',
    summary:
      "Ethereum's Verifiable Claims proposal lets an issuer sign a claim about an identity or a permission without storing the claim on the blockchain.",
    limitation:
      'The verifier must trust the issuer and check whether the claim has expired or the issuer has revoked it.',
    placements: [
      primary(
        'L2',
        'authorization',
        'A smart contract or policy service verifies the signed claim before it approves a payment.',
      ),
    ],
  },
  {
    id: 'erc780',
    name: 'ERC-780',
    category: 'imf-auth',
    imf: 'Table 2',
    originalSources: [
      {
        title: 'ERC-780: Ethereum Claims Registry proposal',
        href: 'https://github.com/ethereum/EIPs/issues/780',
      },
    ],
    variants: 'D2, A1',
    summary:
      'The Ethereum Claims Registry lets issuers publish, update and revoke claims about an address. Agents can use these claims to check an identity.',
    limitation:
      'The registry has no reputation history like ERC-8004. It cannot enforce spending limits or settle a transfer.',
    placements: [
      partial('L2', 'discovery', "The buyer looks up claims about a potential provider's address."),
      primary(
        'L2',
        'authorization',
        'The application checks that an issuer has confirmed the required credentials.',
      ),
    ],
  },
  {
    id: 'visa-vic',
    name: 'Visa VIC',
    fullName: 'Visa Intelligent Commerce',
    category: 'imf-rails',
    imf: 'Layer 1, box 1 and table 2',
    originalSources: [
      {
        title: 'Visa Intelligent Commerce documentation',
        href: 'https://developer.visa.com/docs/visa-intelligent-commerce',
      },
    ],
    variants: 'D2, A2, E2/E3, S1 (Card), V2, C2',
    summary:
      'Visa Intelligent Commerce lets registered agents shop with Visa payment tokens. The issuer checks each purchase before the card network settles it.',
    limitation:
      'Visa controls registration and access. Fixed card fees can make small payments expensive, and outsiders cannot inspect all fraud checks.',
    placements: [
      partial(
        'L1',
        'discovery',
        "Merchants can recognize agents through signed requests under Visa's Trusted Agent Protocol.",
      ),
      primary(
        'L2',
        'authorization',
        'Visa checks registration and token limits. Issuers screen purchases for fraud and money laundering.',
      ),
      primary('L3', 'execution', 'Visa clears and settles the card payment.'),
      partial('L3', 'accounting', 'Network records and cardholder statements support chargebacks.'),
    ],
  },
  {
    id: 'paypal-cymbio',
    name: 'PayPal',
    fullName: 'PayPal / Cymbio',
    category: 'imf-rails',
    imf: 'Box 1',
    originalSources: [
      {
        title: 'PayPal and Cymbio: Agentic commerce services announcement',
        href: 'https://investor.pypl.com/news-and-events/news-details/2025/PayPal-Launches-Agentic-Commerce-Services-to-Power-AI-Driven-Shopping/default.aspx',
      },
    ],
    variants: 'D1, E2, V2, C2',
    summary:
      'Cymbio connects retailer catalogs to shopping agents. PayPal handles checkout, checks for fraud and settles the payment while the retailer remains the merchant of record.',
    limitation:
      "The parties depend on PayPal's risk assessment and dispute process. The payment record alone cannot prove delivery.",
    placements: [
      partial('L1', 'discovery', 'Agents use Cymbio to find products and assemble orders.'),
      partial(
        'L2',
        'authorization',
        'PayPal checks stored credentials and uses transaction history to assess fraud risk.',
      ),
      primary('L3', 'execution', 'PayPal processes the payment for the retailer.'),
      partial(
        'L3',
        'accounting',
        'PayPal keeps receipts and handles disputes between buyers and sellers.',
      ),
    ],
  },
  {
    id: 'rtgs-swift',
    name: 'RTGS / SWIFT',
    fullName: 'RTGS / SWIFT gpi / B2B',
    category: 'imf-rails',
    imf: 'Layer 3, table 2 and cross-border payments',
    originalSources: [
      {
        title: 'BIS: Real-time gross settlement systems',
        href: 'https://www.bis.org/publications/real-time-gross-settlement-systems',
      },
      { title: 'Swift GPI', href: 'https://www.swift.com/products/swift-gpi' },
      {
        title: 'Visa B2B Connect documentation',
        href: 'https://developer.visa.com/docs/vba',
      },
    ],
    variants: 'V1/V2, C2',
    summary:
      'Banks use real-time gross settlement systems to settle payments. SWIFT gpi tracks international payments, and Visa B2B Connect routes payments between businesses.',
    limitation:
      'If many treasury agents move funds at once, they can strain bank liquidity and delay settlement.',
    placements: [
      primary(
        'L3',
        'execution',
        'Banks route payments, manage liquidity during the day and settle transfers.',
      ),
      partial(
        'L3',
        'accounting',
        'Banks reconcile settlement records with payment messages and SWIFT tracking data.',
      ),
    ],
  },
]
