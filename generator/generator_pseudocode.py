"""
Pseudocode / Reference Design for AI-Driven API Test Generator (HW06 - G9.5).
Target SUT: EShop (pinned SHA 85af3ba875c88283615e22cb108f13e2fccaf0e9)
"""

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


@dataclass
class SpecGap:
    endpoint: str
    field_or_rule: str
    description: str
    fallback_oracle: str


@dataclass
class TestCase:
    case_id: str
    fr_id: str
    endpoint: str
    method: str
    technique: str  # EP | BVA | State | Security | Schema | Exploratory
    preconditions: List[str]
    setup_steps: List[str]
    request_payload: Any
    oracle: str
    verify_steps: List[str]
    source_ref: str
    authority: str = "AI"  # AI | SV
    audit_status: str = "PENDING"  # VALID | INVALID | INCOMPLETE
    audit_reason: str = ""
    spec_gap: Optional[SpecGap] = None


def parse_dual_spec(api_spec_md: str, srs_md: str, selected_frs: List[str]) -> Dict[str, Any]:
    """Extract endpoints from api_specification.md and merge with FR/SEC rules in SRS."""
    endpoints = extract_endpoints_for_frs(api_spec_md, selected_frs)
    fr_rules = extract_fr_constraints(srs_md, selected_frs)
    sec_rules = extract_security_requirements(srs_md)  # SEC-01 .. SEC-07
    return {
        "endpoints": endpoints,
        "fr_rules": fr_rules,
        "sec_rules": sec_rules,
    }


def detect_spec_gaps(endpoint: Dict[str, Any], contract: Dict[str, Any]) -> List[SpecGap]:
    """Identify unspecified status codes, error schemas, coercion, or cross-FR ambiguities."""
    gaps: List[SpecGap] = []
    if not contract.get("error_status_codes"):
        gaps.append(
            SpecGap(
                endpoint=endpoint["path"],
                field_or_rule="error_status",
                description="API spec omits exact 400 vs 404 status and error body schema",
                fallback_oracle="Expect 4xx HTTP code with valid JSON object",
            )
        )
    for param in contract.get("ambiguous_params", []):
        gaps.append(
            SpecGap(
                endpoint=endpoint["path"],
                field_or_rule=param,
                description=f"Contract does not define strict validation/coercion for {param}",
                fallback_oracle="Expect 2xx/4xx JSON and log observed behavior as exploratory",
            )
        )
    return gaps


def synthesize_four_layers(
    endpoint: Dict[str, Any],
    contract: Dict[str, Any],
    gaps: List[SpecGap],
    fixture_pool: Dict[str, Any],
) -> List[TestCase]:
    """Synthesize EP/BVA, State Machine, Security Matrix, and Schema validation cases."""
    cases: List[TestCase] = []

    # Layer 1: Equivalence Partitioning & Boundary Value Analysis (single-fault isolation)
    cases.extend(generate_ep_bva_cases(endpoint, contract["fields"], fixture_pool))

    # Layer 2: State transitions & read-after-write persistence verification
    # Important: Keep setup assertions separate from target test oracles!
    cases.extend(generate_state_transition_cases(endpoint, contract["states"], fixture_pool))

    # Layer 3: Cross-route Security Matrix (SEC-02 auth/IDOR on :id, SEC-03 admin role check)
    cases.extend(generate_security_cases(endpoint, contract["auth"], contract["sec_rules"]))

    # Layer 4: Response Schema & Content-Type contract checks
    cases.extend(generate_schema_cases(endpoint, contract["response_schema"]))

    return attach_gap_markers(deduplicate_by_partition(cases), gaps)


def human_audit_and_extend(
    candidates: List[TestCase],
    reviewer_decisions: Dict[str, Dict[str, str]],
    student_extensions: List[TestCase],
) -> List[TestCase]:
    """Mandatory human review gate: label VALID/INVALID/INCOMPLETE, fix flaws, and extend."""
    reviewed: List[TestCase] = []
    for tc in candidates:
        decision = reviewer_decisions[tc.case_id]
        tc.audit_status = decision["label"]  # VALID | INVALID | INCOMPLETE
        tc.audit_reason = decision["reason"]
        if tc.audit_status == "INVALID":
            tc = apply_human_correction(tc, decision["replacement"])
        reviewed.append(tc)

    for ext in student_extensions:
        ext.authority = "SV"
        ext.audit_status = "VALID"
        reviewed.append(ext)

    return reviewed


def generate_test_suite(
    api_spec_md: str,
    srs_md: str,
    selected_frs: List[str],
    fixture_pool: Dict[str, Any],
    reviewer_decisions: Dict[str, Dict[str, str]],
    student_extensions: List[TestCase],
) -> Dict[str, Any]:
    """End-to-end G9.5 pipeline from pinned specs to Postman/Newman + Excel deliverables."""
    parsed = parse_dual_spec(api_spec_md, srs_md, selected_frs)
    all_candidates: List[TestCase] = []
    all_gaps: List[SpecGap] = []

    for ep in parsed["endpoints"]:
        contract = merge_contract(ep, parsed["fr_rules"], parsed["sec_rules"])
        gaps = detect_spec_gaps(ep, contract)
        all_gaps.extend(gaps)
        all_candidates.extend(synthesize_four_layers(ep, contract, gaps, fixture_pool))

    final_cases = human_audit_and_extend(all_candidates, reviewer_decisions, student_extensions)
    return {
        "postman_collection": build_postman_v21(final_cases, header_key="X-Student-Id"),
        "excel_matrix": build_excel_workbook(final_cases, all_gaps),
        "spec_gaps": all_gaps,
    }
