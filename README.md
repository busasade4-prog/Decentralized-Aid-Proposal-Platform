# 🌍 Decentralized Aid Proposal Platform

Welcome to a revolutionary Web3 platform for transparent aid distribution! This project addresses real-world challenges in humanitarian aid and grant funding, such as opacity, corruption, and lack of innovation. Using the Stacks blockchain and Clarity smart contracts, it enables anyone to submit aid proposals, undergo peer reviews, and receive funding through incentivized tokens. Reviewers are rewarded for high-quality contributions, fostering innovative solutions to global problems like disaster relief, poverty alleviation, and environmental initiatives.

## ✨ Features

🔍 Submit detailed aid proposals with goals, budgets, and impact metrics  
🗣️ Peer-review system where community members evaluate proposals  
💰 Funding via native tokens, disbursed based on review scores and votes  
🏆 Reviewer incentives: Earn tokens for accurate, insightful reviews  
📈 Reputation tracking to ensure trustworthy participants  
🔒 Immutable records for transparency and auditability  
⚖️ Dispute resolution for contested reviews or proposals  
🚀 Scalable funding pools crowdsourced from donors  

## 🛠 How It Works

**For Proposers**  
- Draft your aid proposal off-chain (e.g., problem statement, solution, budget).  
- Generate a unique hash of supporting documents.  
- Call the `submit-proposal` function in the Proposal Contract with your hash, title, description, requested amount, and timeline.  
- Your proposal enters a review period where peers can submit evaluations.  

**For Reviewers**  
- Browse active proposals via the Proposal Contract.  
- Submit a review using the Review Contract, including scores (1-10) on feasibility, impact, and innovation, plus comments.  
- Earn reputation points and tokens if your review aligns with the community consensus (via Voting Contract).  

**For Donors and Funders**  
- Contribute to the Funding Pool Contract to build communal aid pools.  
- Vote on top-reviewed proposals using the Voting Contract to allocate funds.  
- Funds are escrowed and released in milestones verified by oracles or community.  

**For Verifiers and Auditors**  
- Use the Reputation Contract to check participant histories.  
- Query the Governance Contract for system rules and updates.  
- Resolve issues via the Dispute Contract if fraud is suspected.  

Proposals that pass reviews and votes receive token funding, encouraging real-world impact. The system uses 8 smart contracts to ensure decentralization and security.

## 📚 Smart Contracts Overview

This project leverages Clarity for secure, predictable smart contracts on Stacks. Here's a breakdown of the 8 contracts involved:

1. **Proposal Contract**  
   - Handles submission, storage, and retrieval of aid proposals.  
   - Functions: `submit-proposal`, `get-proposal-details`, `update-proposal-status`.  
   - Stores: Proposal ID, creator, hash, title, description, requested amount, timeline.  

2. **Review Contract**  
   - Manages peer reviews for proposals.  
   - Functions: `submit-review`, `get-reviews-for-proposal`, `calculate-average-score`.  
   - Stores: Review ID, reviewer, proposal ID, scores, comments.  

3. **Voting Contract**  
   - Enables community voting on reviewed proposals.  
   - Functions: `cast-vote`, `tally-votes`, `end-voting-period`.  
   - Integrates with token holdings for weighted voting.  

4. **Token Contract** (SIP-10 Compliant)  
   - Defines the fungible token used for funding and incentives.  
   - Functions: `mint-tokens`, `transfer`, `burn`.  
   - Used for rewarding reviewers and disbursing aid.  

5. **Funding Pool Contract**  
   - Manages pooled donations and allocations.  
   - Functions: `deposit-funds`, `allocate-to-proposal`, `withdraw-unallocated`.  
   - Ensures funds are locked until voting completes.  

6. **Reputation Contract**  
   - Tracks user reputation based on review accuracy and participation.  
   - Functions: `update-reputation`, `get-user-reputation`, `penalize-bad-actor`.  
   - Influences voting weight and incentive payouts.  

7. **Escrow Contract**  
   - Holds funds in escrow for approved proposals, releasing on milestones.  
   - Functions: `create-escrow`, `release-funds`, `refund-escrow`.  
   - Integrates with Oracle Contract for milestone verification.  

8. **Oracle Contract**  
   - Provides external data feeds for real-world verification (e.g., proof of impact).  
   - Functions: `submit-oracle-data`, `query-oracle`, `validate-data`.  
   - Uses trusted oracles to confirm proposal outcomes.  

9. **Dispute Contract** (Optional Extension)  
   - Handles resolutions for contested reviews or fund releases.  
   - Functions: `file-dispute`, `vote-on-dispute`, `resolve-dispute`.  
   - Escalates to governance for final decisions.  

10. **Governance Contract**  
    - Oversees system parameters, upgrades, and DAO-like decisions.  
    - Functions: `propose-change`, `vote-on-governance`, `execute-proposal`.  
    - Allows token holders to evolve the platform.  

(Note: The core system uses 8 contracts; the last two are for advanced features like disputes and governance.)

## 🚀 Getting Started

1. Set up a Stacks wallet and acquire STX for gas fees.  
2. Deploy the contracts using Clarinet (Stacks dev tool).  
3. Interact via the Stacks Explorer or custom frontend.  
4. Test on the Stacks testnet before mainnet deployment.  

This platform empowers communities to drive aid innovation transparently—join the movement! If you're building this, consider integrating with IPFS for off-chain storage of proposal details.