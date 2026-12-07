import pytest
from pydantic import ValidationError
from app.schemas import ProjectCreate, EvidenceCreate, RiskCreate, MemberCreate

def test_project_accepts_valid_minimum():
    item = ProjectCreate(project_code="REE-001", project_name="Papua REE", commodity="Rare Earth Elements")
    assert item.country_code == "ID"

def test_project_rejects_unexpected_fields():
    with pytest.raises(ValidationError):
        ProjectCreate(project_code="REE-001", project_name="Papua REE", commodity="REE", secret="no")

def test_project_code_rejects_spaces():
    with pytest.raises(ValidationError):
        ProjectCreate(project_code="REE 001", project_name="Papua REE", commodity="REE")

def test_evidence_category_is_allowlisted():
    with pytest.raises(ValidationError):
        EvidenceCreate(category="unverified", title="Assay", source_reference="LAB-001", observed_at="2026-12-01")

def test_risk_score_bounds():
    with pytest.raises(ValidationError):
        RiskCreate(category="HSE", title="Water", likelihood=6, impact=3, risk_owner="HSE Manager")

def test_member_subject_is_required():
    with pytest.raises(ValidationError):
        MemberCreate(subject="x")
