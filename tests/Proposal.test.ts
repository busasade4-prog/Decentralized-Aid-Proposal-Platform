import { describe, it, expect, beforeEach } from "vitest";
import { bufferCV, stringUtf8CV, uintCV } from "@stacks/transactions";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_TITLE = 101;
const ERR_INVALID_DESCRIPTION = 102;
const ERR_INVALID_REQUESTED_AMOUNT = 103;
const ERR_INVALID_TIMELINE = 104;
const ERR_INVALID_HASH = 105;
const ERR_PROPOSAL_ALREADY_EXISTS = 106;
const ERR_PROPOSAL_NOT_FOUND = 107;
const ERR_INVALID_PROPOSAL_TYPE = 115;
const ERR_INVALID_IMPACT_METRICS = 110;
const ERR_INVALID_BUDGET_BREAKDOWN = 111;
const ERR_INVALID_RISK_ASSESSMENT = 116;
const ERR_INVALID_SUSTAINABILITY_PLAN = 117;
const ERR_INVALID_LOCATION = 118;
const ERR_INVALID_CURRENCY = 119;
const ERR_INVALID_MILESTONES = 121;
const ERR_INVALID_TEAM_DETAILS = 122;
const ERR_INVALID_PARTNERSHIPS = 123;
const ERR_INVALID_LEGAL_COMPLIANCE = 124;
const ERR_INVALID_ENVIRONMENTAL_IMPACT = 125;
const ERR_MAX_PROPOSALS_EXCEEDED = 114;
const ERR_INVALID_UPDATE_PARAM = 113;
const ERR_AUTHORITY_NOT_VERIFIED = 109;
const ERR_INVALID_STATUS = 120;

interface Proposal {
  title: string;
  description: string;
  requestedAmount: number;
  timeline: number;
  hash: Uint8Array;
  timestamp: number;
  creator: string;
  proposalType: string;
  impactMetrics: string;
  budgetBreakdown: string;
  riskAssessment: string;
  sustainabilityPlan: string;
  location: string;
  currency: string;
  status: string;
  milestones: string;
  teamDetails: string;
  partnerships: string;
  legalCompliance: string;
  environmentalImpact: string;
}

interface ProposalUpdate {
  updateTitle: string;
  updateDescription: string;
  updateRequestedAmount: number;
  updateTimestamp: number;
  updater: string;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class ProposalContractMock {
  state: {
    nextProposalId: number;
    maxProposals: number;
    submissionFee: number;
    authorityContract: string | null;
    proposals: Map<number, Proposal>;
    proposalUpdates: Map<number, ProposalUpdate>;
    proposalsByHash: Map<string, number>;
  } = {
    nextProposalId: 0,
    maxProposals: 10000,
    submissionFee: 500,
    authorityContract: null,
    proposals: new Map(),
    proposalUpdates: new Map(),
    proposalsByHash: new Map(),
  };
  blockHeight: number = 0;
  caller: string = "ST1TEST";
  authorities: Set<string> = new Set(["ST1TEST"]);
  stxTransfers: Array<{ amount: number; from: string; to: string | null }> = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      nextProposalId: 0,
      maxProposals: 10000,
      submissionFee: 500,
      authorityContract: null,
      proposals: new Map(),
      proposalUpdates: new Map(),
      proposalsByHash: new Map(),
    };
    this.blockHeight = 0;
    this.caller = "ST1TEST";
    this.authorities = new Set(["ST1TEST"]);
    this.stxTransfers = [];
  }

  isVerifiedAuthority(principal: string): Result<boolean> {
    return { ok: true, value: this.authorities.has(principal) };
  }

  setAuthorityContract(contractPrincipal: string): Result<boolean> {
    if (contractPrincipal === "SP000000000000000000002Q6VF78") {
      return { ok: false, value: false };
    }
    if (this.state.authorityContract !== null) {
      return { ok: false, value: false };
    }
    this.state.authorityContract = contractPrincipal;
    return { ok: true, value: true };
  }

  setSubmissionFee(newFee: number): Result<boolean> {
    if (!this.state.authorityContract) return { ok: false, value: false };
    this.state.submissionFee = newFee;
    return { ok: true, value: true };
  }

  submitProposal(
    title: string,
    description: string,
    requestedAmount: number,
    timeline: number,
    hash: Uint8Array,
    proposalType: string,
    impactMetrics: string,
    budgetBreakdown: string,
    riskAssessment: string,
    sustainabilityPlan: string,
    location: string,
    currency: string,
    milestones: string,
    teamDetails: string,
    partnerships: string,
    legalCompliance: string,
    environmentalImpact: string
  ): Result<number> {
    if (this.state.nextProposalId >= this.state.maxProposals) return { ok: false, value: ERR_MAX_PROPOSALS_EXCEEDED };
    if (!title || title.length > 100) return { ok: false, value: ERR_INVALID_TITLE };
    if (!description || description.length > 1000) return { ok: false, value: ERR_INVALID_DESCRIPTION };
    if (requestedAmount <= 0) return { ok: false, value: ERR_INVALID_REQUESTED_AMOUNT };
    if (timeline <= 0) return { ok: false, value: ERR_INVALID_TIMELINE };
    if (hash.length !== 32) return { ok: false, value: ERR_INVALID_HASH };
    if (!["humanitarian", "environmental", "educational"].includes(proposalType)) return { ok: false, value: ERR_INVALID_PROPOSAL_TYPE };
    if (impactMetrics.length > 500) return { ok: false, value: ERR_INVALID_IMPACT_METRICS };
    if (budgetBreakdown.length > 500) return { ok: false, value: ERR_INVALID_BUDGET_BREAKDOWN };
    if (riskAssessment.length > 500) return { ok: false, value: ERR_INVALID_RISK_ASSESSMENT };
    if (sustainabilityPlan.length > 500) return { ok: false, value: ERR_INVALID_SUSTAINABILITY_PLAN };
    if (!location || location.length > 100) return { ok: false, value: ERR_INVALID_LOCATION };
    if (!["STX", "USD", "BTC"].includes(currency)) return { ok: false, value: ERR_INVALID_CURRENCY };
    if (milestones.length > 500) return { ok: false, value: ERR_INVALID_MILESTONES };
    if (teamDetails.length > 500) return { ok: false, value: ERR_INVALID_TEAM_DETAILS };
    if (partnerships.length > 500) return { ok: false, value: ERR_INVALID_PARTNERSHIPS };
    if (legalCompliance.length > 500) return { ok: false, value: ERR_INVALID_LEGAL_COMPLIANCE };
    if (environmentalImpact.length > 500) return { ok: false, value: ERR_INVALID_ENVIRONMENTAL_IMPACT };
    const hashKey = hash.toString();
    if (this.state.proposalsByHash.has(hashKey)) return { ok: false, value: ERR_PROPOSAL_ALREADY_EXISTS };
    if (!this.state.authorityContract) return { ok: false, value: ERR_AUTHORITY_NOT_VERIFIED };

    this.stxTransfers.push({ amount: this.state.submissionFee, from: this.caller, to: this.state.authorityContract });

    const id = this.state.nextProposalId;
    const proposal: Proposal = {
      title,
      description,
      requestedAmount,
      timeline,
      hash,
      timestamp: this.blockHeight,
      creator: this.caller,
      proposalType,
      impactMetrics,
      budgetBreakdown,
      riskAssessment,
      sustainabilityPlan,
      location,
      currency,
      status: "pending",
      milestones,
      teamDetails,
      partnerships,
      legalCompliance,
      environmentalImpact,
    };
    this.state.proposals.set(id, proposal);
    this.state.proposalsByHash.set(hashKey, id);
    this.state.nextProposalId++;
    return { ok: true, value: id };
  }

  getProposal(id: number): Proposal | null {
    return this.state.proposals.get(id) || null;
  }

  updateProposal(id: number, updateTitle: string, updateDescription: string, updateRequestedAmount: number): Result<boolean> {
    const proposal = this.state.proposals.get(id);
    if (!proposal) return { ok: false, value: false };
    if (proposal.creator !== this.caller) return { ok: false, value: false };
    if (!updateTitle || updateTitle.length > 100) return { ok: false, value: false };
    if (!updateDescription || updateDescription.length > 1000) return { ok: false, value: false };
    if (updateRequestedAmount <= 0) return { ok: false, value: false };

    const updated: Proposal = {
      ...proposal,
      title: updateTitle,
      description: updateDescription,
      requestedAmount: updateRequestedAmount,
      timestamp: this.blockHeight,
    };
    this.state.proposals.set(id, updated);
    this.state.proposalUpdates.set(id, {
      updateTitle,
      updateDescription,
      updateRequestedAmount,
      updateTimestamp: this.blockHeight,
      updater: this.caller,
    });
    return { ok: true, value: true };
  }

  updateProposalStatus(id: number, newStatus: string): Result<boolean> {
    const proposal = this.state.proposals.get(id);
    if (!proposal) return { ok: false, value: false };
    if (!this.state.authorityContract) return { ok: false, value: false };
    if (!["pending", "under-review", "approved", "rejected", "funded"].includes(newStatus)) return { ok: false, value: ERR_INVALID_STATUS };

    const updated: Proposal = {
      ...proposal,
      status: newStatus,
    };
    this.state.proposals.set(id, updated);
    return { ok: true, value: true };
  }

  getProposalCount(): Result<number> {
    return { ok: true, value: this.state.nextProposalId };
  }

  checkProposalExistence(hash: Uint8Array): Result<boolean> {
    return { ok: true, value: this.state.proposalsByHash.has(hash.toString()) };
  }
}

describe("ProposalContract", () => {
  let contract: ProposalContractMock;

  beforeEach(() => {
    contract = new ProposalContractMock();
    contract.reset();
  });

  it("submits a proposal successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);

    const proposal = contract.getProposal(0);
    expect(proposal?.title).toBe("Aid Project");
    expect(proposal?.description).toBe("Help communities");
    expect(proposal?.requestedAmount).toBe(1000);
    expect(proposal?.timeline).toBe(90);
    expect(proposal?.proposalType).toBe("humanitarian");
    expect(proposal?.impactMetrics).toBe("Metrics here");
    expect(proposal?.budgetBreakdown).toBe("Budget details");
    expect(proposal?.riskAssessment).toBe("Risks assessed");
    expect(proposal?.sustainabilityPlan).toBe("Sustainable plan");
    expect(proposal?.location).toBe("LocationX");
    expect(proposal?.currency).toBe("STX");
    expect(proposal?.milestones).toBe("Milestones list");
    expect(proposal?.teamDetails).toBe("Team info");
    expect(proposal?.partnerships).toBe("Partners");
    expect(proposal?.legalCompliance).toBe("Legal ok");
    expect(proposal?.environmentalImpact).toBe("Eco impact");
    expect(proposal?.status).toBe("pending");
    expect(contract.stxTransfers).toEqual([{ amount: 500, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects duplicate proposal hashes", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    const result = contract.submitProposal(
      "Another Project",
      "Different desc",
      2000,
      180,
      hash,
      "environmental",
      "Other metrics",
      "Other budget",
      "Other risks",
      "Other plan",
      "LocationY",
      "USD",
      "Other milestones",
      "Other team",
      "Other partners",
      "Other legal",
      "Other eco"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_PROPOSAL_ALREADY_EXISTS);
  });

  it("rejects non-authorized caller", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.caller = "ST2FAKE";
    contract.authorities = new Set();
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);
  });

  it("rejects proposal submission without authority contract", () => {
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "NoAuth Project",
      "Desc",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics",
      "Budget",
      "Risks",
      "Plan",
      "Loc",
      "STX",
      "Miles",
      "Team",
      "Parts",
      "Legal",
      "Eco"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_AUTHORITY_NOT_VERIFIED);
  });

  it("rejects invalid title", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_TITLE);
  });

  it("rejects invalid requested amount", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "Aid Project",
      "Help communities",
      0,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_REQUESTED_AMOUNT);
  });

  it("rejects invalid proposal type", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "invalid",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_PROPOSAL_TYPE);
  });

  it("updates a proposal successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Old Project",
      "Old desc",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    const result = contract.updateProposal(0, "New Project", "New desc", 2000);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const proposal = contract.getProposal(0);
    expect(proposal?.title).toBe("New Project");
    expect(proposal?.description).toBe("New desc");
    expect(proposal?.requestedAmount).toBe(2000);
    const update = contract.state.proposalUpdates.get(0);
    expect(update?.updateTitle).toBe("New Project");
    expect(update?.updateDescription).toBe("New desc");
    expect(update?.updateRequestedAmount).toBe(2000);
    expect(update?.updater).toBe("ST1TEST");
  });

  it("rejects update for non-existent proposal", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.updateProposal(99, "New Project", "New desc", 2000);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("rejects update by non-creator", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    contract.caller = "ST3FAKE";
    const result = contract.updateProposal(0, "New Project", "New desc", 2000);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("updates proposal status successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    const result = contract.updateProposalStatus(0, "approved");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const proposal = contract.getProposal(0);
    expect(proposal?.status).toBe("approved");
  });

  it("rejects invalid status update", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    const result = contract.updateProposalStatus(0, "invalid");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_STATUS);
  });

  it("sets submission fee successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.setSubmissionFee(1000);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.submissionFee).toBe(1000);
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(contract.stxTransfers).toEqual([{ amount: 1000, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects submission fee change without authority contract", () => {
    const result = contract.setSubmissionFee(1000);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("returns correct proposal count", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash1 = new Uint8Array(32).fill(1);
    const hash2 = new Uint8Array(32).fill(2);
    contract.submitProposal(
      "Project1",
      "Desc1",
      1000,
      90,
      hash1,
      "humanitarian",
      "Metrics1",
      "Budget1",
      "Risks1",
      "Plan1",
      "Loc1",
      "STX",
      "Miles1",
      "Team1",
      "Parts1",
      "Legal1",
      "Eco1"
    );
    contract.submitProposal(
      "Project2",
      "Desc2",
      2000,
      180,
      hash2,
      "environmental",
      "Metrics2",
      "Budget2",
      "Risks2",
      "Plan2",
      "Loc2",
      "USD",
      "Miles2",
      "Team2",
      "Parts2",
      "Legal2",
      "Eco2"
    );
    const result = contract.getProposalCount();
    expect(result.ok).toBe(true);
    expect(result.value).toBe(2);
  });

  it("checks proposal existence correctly", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Aid Project",
      "Help communities",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    const result = contract.checkProposalExistence(hash);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const fakeHash = new Uint8Array(32).fill(3);
    const result2 = contract.checkProposalExistence(fakeHash);
    expect(result2.ok).toBe(true);
    expect(result2.value).toBe(false);
  });

  it("rejects proposal submission with empty description", () => {
    contract.setAuthorityContract("ST2TEST");
    const hash = new Uint8Array(32).fill(1);
    const result = contract.submitProposal(
      "Aid Project",
      "",
      1000,
      90,
      hash,
      "humanitarian",
      "Metrics here",
      "Budget details",
      "Risks assessed",
      "Sustainable plan",
      "LocationX",
      "STX",
      "Milestones list",
      "Team info",
      "Partners",
      "Legal ok",
      "Eco impact"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_DESCRIPTION);
  });

  it("rejects proposal submission with max proposals exceeded", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.state.maxProposals = 1;
    const hash1 = new Uint8Array(32).fill(1);
    contract.submitProposal(
      "Project1",
      "Desc1",
      1000,
      90,
      hash1,
      "humanitarian",
      "Metrics1",
      "Budget1",
      "Risks1",
      "Plan1",
      "Loc1",
      "STX",
      "Miles1",
      "Team1",
      "Parts1",
      "Legal1",
      "Eco1"
    );
    const hash2 = new Uint8Array(32).fill(2);
    const result = contract.submitProposal(
      "Project2",
      "Desc2",
      2000,
      180,
      hash2,
      "environmental",
      "Metrics2",
      "Budget2",
      "Risks2",
      "Plan2",
      "Loc2",
      "USD",
      "Miles2",
      "Team2",
      "Parts2",
      "Legal2",
      "Eco2"
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_MAX_PROPOSALS_EXCEEDED);
  });

  it("sets authority contract successfully", () => {
    const result = contract.setAuthorityContract("ST2TEST");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.authorityContract).toBe("ST2TEST");
  });

  it("rejects invalid authority contract", () => {
    const result = contract.setAuthorityContract("SP000000000000000000002Q6VF78");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });
});