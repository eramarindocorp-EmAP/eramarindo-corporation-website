from datetime import date
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class ProjectCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    project_code: str = Field(min_length=2, max_length=40, pattern=r"^[A-Za-z0-9._-]+$")
    project_name: str = Field(min_length=2, max_length=180)
    commodity: str = Field(min_length=2, max_length=120)
    country_code: str = Field(default="ID", min_length=2, max_length=2, pattern=r"^[A-Z]{2}$")
    province_code: str | None = Field(default=None, max_length=40)

class EvidenceCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: Literal["geology","assay","market","legal","technical","environmental","community","finance","other"]
    title: str = Field(min_length=2, max_length=200)
    source_reference: str = Field(min_length=3, max_length=2000)
    observed_at: date
    confidentiality: Literal["public","internal","confidential","restricted"] = "internal"

class RiskCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    category: str = Field(min_length=2, max_length=30)
    title: str = Field(min_length=2, max_length=200)
    likelihood: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)
    risk_owner: str = Field(min_length=2, max_length=255)
    mitigation_plan: str | None = Field(default=None, max_length=5000)

class MemberCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    subject: str = Field(min_length=2, max_length=255)

