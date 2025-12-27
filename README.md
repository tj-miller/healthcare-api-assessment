# TJ Miller - Healthcare API Assessment

## Outline

1. Fetches the full patient list from the API.
2. Validates inconsistent patient data.
3. Computes risk scores per patient as follows:
   - Blood Pressure risk (0–3)
   - Temperature risk (0–2)
   - Age risk (0–2)
   - Total risk = BP + Temp + Age
4. Produces required alert lists and submits.

## Risk Rankings

### Blood Pressure

- Normal (Sys <120 AND Dia <80): 0
- Elevated (Sys 120–129 AND Dia <80): 1
- Stage 1 (Sys 130–139 OR Dia 80–89): 2
- Stage 2 (Sys >=140 OR Dia >=90): 3  
  If systolic/diastolic fall into different categories, the higher risk stage is used.

Invalid/missing BP: 0 points and flagged as a data quality issue.

### Temperature

- <= 99.5°F: 0
- 99.6–100.9°F: 1
- > = 101.0°F: 2

Invalid/missing temp: 0 points and flagged.

### Age

- < 40: 0
- 40–65 (inclusive): 1
- > 65: 2

Invalid/missing age: 0 points and flagged.

## Outputs

- `highRiskPatients`: patient IDs with total risk >= 4
- `feverPatients`: patient IDs with temperature >= 99.6°F
- `dataQualityIssues`: patient IDs with any invalid/missing BP, Temp, or Age
