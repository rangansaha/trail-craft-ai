from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

PLAIN_CHAR = r"[^<>\x00-\x1f\x7f-\x9f\u2028\u2029]"
Place = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120, pattern=f"^{PLAIN_CHAR}+$")]
Country = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100, pattern=f"^{PLAIN_CHAR}*$")]
Interest = Annotated[str, StringConstraints(strip_whitespace=True, max_length=60, pattern=f"^{PLAIN_CHAR}+$")]


class TripRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)
    destination: Place
    country: Country = ""
    days: int = Field(ge=1, le=30)
    travelers: int = Field(ge=1, le=50)
    budget: float = Field(gt=0, le=1_000_000)
    travel_style: Literal["budget", "balanced", "luxury"] = "balanced"
    interests: list[Interest] = Field(default_factory=list, max_length=20)
