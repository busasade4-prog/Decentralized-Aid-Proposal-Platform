proposal.clar
(define-constant ERR-NOT-AUTHORIZED u100)
(define-constant ERR-INVALID-TITLE u101)
(define-constant ERR-INVALID-DESCRIPTION u102)
(define-constant ERR-INVALID-REQUESTED-AMOUNT u103)
(define-constant ERR-INVALID-TIMELINE u104)
(define-constant ERR-INVALID-HASH u105)
(define-constant ERR-PROPOSAL-ALREADY-EXISTS u106)
(define-constant ERR-PROPOSAL-NOT-FOUND u107)
(define-constant ERR-INVALID-TIMESTAMP u108)
(define-constant ERR-AUTHORITY-NOT-VERIFIED u109)
(define-constant ERR-INVALID-IMPACT-METRICS u110)
(define-constant ERR-INVALID-BUDGET-BREAKDOWN u111)
(define-constant ERR-PROPOSAL-UPDATE-NOT-ALLOWED u112)
(define-constant ERR-INVALID-UPDATE-PARAM u113)
(define-constant ERR-MAX-PROPOSALS-EXCEEDED u114)
(define-constant ERR-INVALID-PROPOSAL-TYPE u115)
(define-constant ERR-INVALID-RISK-ASSESSMENT u116)
(define-constant ERR-INVALID-SUSTAINABILITY-PLAN u117)
(define-constant ERR-INVALID-LOCATION u118)
(define-constant ERR-INVALID-CURRENCY u119)
(define-constant ERR-INVALID-STATUS u120)
(define-constant ERR-INVALID-MILESTONES u121)
(define-constant ERR-INVALID-TEAM-DETAILS u122)
(define-constant ERR-INVALID-PARTNERSHIPS u123)
(define-constant ERR-INVALID-LEGAL-COMPLIANCE u124)
(define-constant ERR-INVALID-ENVIRONMENTAL-IMPACT u125)

(define-data-var next-proposal-id uint u0)
(define-data-var max-proposals uint u10000)
(define-data-var submission-fee uint u500)
(define-data-var authority-contract (optional principal) none)

(define-map proposals
  uint
  {
    title: (string-utf8 100),
    description: (string-utf8 1000),
    requested-amount: uint,
    timeline: uint,
    hash: (buff 32),
    timestamp: uint,
    creator: principal,
    proposal-type: (string-utf8 50),
    impact-metrics: (string-utf8 500),
    budget-breakdown: (string-utf8 500),
    risk-assessment: (string-utf8 500),
    sustainability-plan: (string-utf8 500),
    location: (string-utf8 100),
    currency: (string-utf8 20),
    status: (string-utf8 20),
    milestones: (string-utf8 500),
    team-details: (string-utf8 500),
    partnerships: (string-utf8 500),
    legal-compliance: (string-utf8 500),
    environmental-impact: (string-utf8 500)
  }
)

(define-map proposals-by-hash
  (buff 32)
  uint)

(define-map proposal-updates
  uint
  {
    update-title: (string-utf8 100),
    update-description: (string-utf8 1000),
    update-requested-amount: uint,
    update-timestamp: uint,
    updater: principal
  }
)

(define-read-only (get-proposal (id uint))
  (map-get? proposals id)
)

(define-read-only (get-proposal-updates (id uint))
  (map-get? proposal-updates id)
)

(define-read-only (is-proposal-registered (hash (buff 32)))
  (is-some (map-get? proposals-by-hash hash))
)

(define-private (validate-title (title (string-utf8 100)))
  (if (and (> (len title) u0) (<= (len title) u100))
      (ok true)
      (err ERR-INVALID-TITLE))
)

(define-private (validate-description (desc (string-utf8 1000)))
  (if (and (> (len desc) u0) (<= (len desc) u1000))
      (ok true)
      (err ERR-INVALID-DESCRIPTION))
)

(define-private (validate-requested-amount (amount uint))
  (if (> amount u0)
      (ok true)
      (err ERR-INVALID-REQUESTED-AMOUNT))
)

(define-private (validate-timeline (timeline uint))
  (if (> timeline u0)
      (ok true)
      (err ERR-INVALID-TIMELINE))
)

(define-private (validate-hash (hash (buff 32)))
  (if (is-eq (len hash) u32)
      (ok true)
      (err ERR-INVALID-HASH))
)

(define-private (validate-timestamp (ts uint))
  (if (>= ts block-height)
      (ok true)
      (err ERR-INVALID-TIMESTAMP))
)

(define-private (validate-proposal-type (type (string-utf8 50)))
  (if (or (is-eq type u"humanitarian") (is-eq type u"environmental") (is-eq type u"educational"))
      (ok true)
      (err ERR-INVALID-PROPOSAL-TYPE))
)

(define-private (validate-impact-metrics (metrics (string-utf8 500)))
  (if (<= (len metrics) u500)
      (ok true)
      (err ERR-INVALID-IMPACT-METRICS))
)

(define-private (validate-budget-breakdown (budget (string-utf8 500)))
  (if (<= (len budget) u500)
      (ok true)
      (err ERR-INVALID-BUDGET-BREAKDOWN))
)

(define-private (validate-risk-assessment (risk (string-utf8 500)))
  (if (<= (len risk) u500)
      (ok true)
      (err ERR-INVALID-RISK-ASSESSMENT))
)

(define-private (validate-sustainability-plan (plan (string-utf8 500)))
  (if (<= (len plan) u500)
      (ok true)
      (err ERR-INVALID-SUSTAINABILITY-PLAN))
)

(define-private (validate-location (loc (string-utf8 100)))
  (if (and (> (len loc) u0) (<= (len loc) u100))
      (ok true)
      (err ERR-INVALID-LOCATION))
)

(define-private (validate-currency (cur (string-utf8 20)))
  (if (or (is-eq cur u"STX") (is-eq cur u"USD") (is-eq cur u"BTC"))
      (ok true)
      (err ERR-INVALID-CURRENCY))
)

(define-private (validate-milestones (milestones (string-utf8 500)))
  (if (<= (len milestones) u500)
      (ok true)
      (err ERR-INVALID-MILESTONES))
)

(define-private (validate-team-details (team (string-utf8 500)))
  (if (<= (len team) u500)
      (ok true)
      (err ERR-INVALID-TEAM-DETAILS))
)

(define-private (validate-partnerships (partners (string-utf8 500)))
  (if (<= (len partners) u500)
      (ok true)
      (err ERR-INVALID-PARTNERSHIPS))
)

(define-private (validate-legal-compliance (legal (string-utf8 500)))
  (if (<= (len legal) u500)
      (ok true)
      (err ERR-INVALID-LEGAL-COMPLIANCE))
)

(define-private (validate-environmental-impact (impact (string-utf8 500)))
  (if (<= (len impact) u500)
      (ok true)
      (err ERR-INVALID-ENVIRONMENTAL-IMPACT))
)

(define-private (validate-principal (p principal))
  (if (not (is-eq p 'SP000000000000000000002Q6VF78))
      (ok true)
      (err ERR-NOT-AUTHORIZED))
)

(define-public (set-authority-contract (contract-principal principal))
  (begin
    (try! (validate-principal contract-principal))
    (asserts! (is-none (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set authority-contract (some contract-principal))
    (ok true)
  )
)

(define-public (set-max-proposals (new-max uint))
  (begin
    (asserts! (> new-max u0) (err ERR-MAX_PROPOSALS-EXCEEDED))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set max-proposals new-max)
    (ok true)
  )
)

(define-public (set-submission-fee (new-fee uint))
  (begin
    (asserts! (>= new-fee u0) (err ERR-INVALID-UPDATE-PARAM))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set submission-fee new-fee)
    (ok true)
  )
)

(define-public (submit-proposal
  (title (string-utf8 100))
  (description (string-utf8 1000))
  (requested-amount uint)
  (timeline uint)
  (hash (buff 32))
  (proposal-type (string-utf8 50))
  (impact-metrics (string-utf8 500))
  (budget-breakdown (string-utf8 500))
  (risk-assessment (string-utf8 500))
  (sustainability-plan (string-utf8 500))
  (location (string-utf8 100))
  (currency (string-utf8 20))
  (milestones (string-utf8 500))
  (team-details (string-utf8 500))
  (partnerships (string-utf8 500))
  (legal-compliance (string-utf8 500))
  (environmental-impact (string-utf8 500))
)
  (let (
        (next-id (var-get next-proposal-id))
        (current-max (var-get max-proposals))
        (authority (var-get authority-contract))
      )
    (asserts! (< next-id current-max) (err ERR-MAX_PROPOSALS-EXCEEDED))
    (try! (validate-title title))
    (try! (validate-description description))
    (try! (validate-requested-amount requested-amount))
    (try! (validate-timeline timeline))
    (try! (validate-hash hash))
    (try! (validate-proposal-type proposal-type))
    (try! (validate-impact-metrics impact-metrics))
    (try! (validate-budget-breakdown budget-breakdown))
    (try! (validate-risk-assessment risk-assessment))
    (try! (validate-sustainability-plan sustainability-plan))
    (try! (validate-location location))
    (try! (validate-currency currency))
    (try! (validate-milestones milestones))
    (try! (validate-team-details team-details))
    (try! (validate-partnerships partnerships))
    (try! (validate-legal-compliance legal-compliance))
    (try! (validate-environmental-impact environmental-impact))
    (asserts! (is-none (map-get? proposals-by-hash hash)) (err ERR-PROPOSAL-ALREADY-EXISTS))
    (let ((authority-recipient (unwrap! authority (err ERR-AUTHORITY-NOT-VERIFIED))))
      (try! (stx-transfer? (var-get submission-fee) tx-sender authority-recipient))
    )
    (map-set proposals next-id
      {
        title: title,
        description: description,
        requested-amount: requested-amount,
        timeline: timeline,
        hash: hash,
        timestamp: block-height,
        creator: tx-sender,
        proposal-type: proposal-type,
        impact-metrics: impact-metrics,
        budget-breakdown: budget-breakdown,
        risk-assessment: risk-assessment,
        sustainability-plan: sustainability-plan,
        location: location,
        currency: currency,
        status: u"pending",
        milestones: milestones,
        team-details: team-details,
        partnerships: partnerships,
        legal-compliance: legal-compliance,
        environmental-impact: environmental-impact
      }
    )
    (map-set proposals-by-hash hash next-id)
    (var-set next-proposal-id (+ next-id u1))
    (print { event: "proposal-submitted", id: next-id })
    (ok next-id)
  )
)

(define-public (update-proposal
  (proposal-id uint)
  (update-title (string-utf8 100))
  (update-description (string-utf8 1000))
  (update-requested-amount uint)
)
  (let ((proposal (map-get? proposals proposal-id)))
    (match proposal
      p
        (begin
          (asserts! (is-eq (get creator p) tx-sender) (err ERR-NOT-AUTHORIZED))
          (try! (validate-title update-title))
          (try! (validate-description update-description))
          (try! (validate-requested-amount update-requested-amount))
          (map-set proposals proposal-id
            {
              title: update-title,
              description: update-description,
              requested-amount: update-requested-amount,
              timeline: (get timeline p),
              hash: (get hash p),
              timestamp: block-height,
              creator: (get creator p),
              proposal-type: (get proposal-type p),
              impact-metrics: (get impact-metrics p),
              budget-breakdown: (get budget-breakdown p),
              risk-assessment: (get risk-assessment p),
              sustainability-plan: (get sustainability-plan p),
              location: (get location p),
              currency: (get currency p),
              status: (get status p),
              milestones: (get milestones p),
              team-details: (get team-details p),
              partnerships: (get partnerships p),
              legal-compliance: (get legal-compliance p),
              environmental-impact: (get environmental-impact p)
            }
          )
          (map-set proposal-updates proposal-id
            {
              update-title: update-title,
              update-description: update-description,
              update-requested-amount: update-requested-amount,
              update-timestamp: block-height,
              updater: tx-sender
            }
          )
          (print { event: "proposal-updated", id: proposal-id })
          (ok true)
        )
      (err ERR-PROPOSAL-NOT-FOUND)
    )
  )
)

(define-public (update-proposal-status (proposal-id uint) (new-status (string-utf8 20)))
  (let ((proposal (map-get? proposals proposal-id)))
    (match proposal
      p
        (begin
          (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
          (asserts! (or (is-eq new-status u"pending") (is-eq new-status u"under-review") (is-eq new-status u"approved") (is-eq new-status u"rejected") (is-eq new-status u"funded")) (err ERR-INVALID-STATUS))
          (map-set proposals proposal-id
            (merge p { status: new-status })
          )
          (print { event: "proposal-status-updated", id: proposal-id, status: new-status })
          (ok true)
        )
      (err ERR-PROPOSAL-NOT-FOUND)
    )
  )
)

(define-public (get-proposal-count)
  (ok (var-get next-proposal-id))
)

(define-public (check-proposal-existence (hash (buff 32)))
  (ok (is-proposal-registered hash))
)
