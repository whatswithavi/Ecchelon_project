# Specification: VitalsLocal - Community Wellness Hub

## Project Overview
VitalsLocal is a unified health platform integrating AI triage, habit tracking, and local commerce rewards. It bridges rural accessibility gaps with local-language AI and automates emergency workflows via RPA.

## User Roles & Onboarding
### 1. Landing / Role Selection
- **Role Cards**: "I am a Patient" | "I am a Doctor"
- **Onboarding Q&A**:
  - **Patient**: Age, Weight, Primary Health Goal, Preferred Language/Dialect.
  - **Doctor**: Specialization, Registration ID, Hospital/Clinic Affiliate.

## Core Features
### 1. Patient Dashboard (Simplified HUD)
- **Vitals Rings**: Real-time progress for Water and Medicine doses.
- **Meds Roadmap**: Timeline showing Completed, Upcoming, and **Missed** doses.
- **Missed Log**: A counter and alert system for non-compliance tracking.
- **Next Check-in**: A high-visibility card showing the next scheduled doctor visit.

### 2. AI Symptom Explainer (Triage)
- **Engine**: Groq API (Llama3-70b-8192) for near-instant local language analysis.
- **Input**: Voice or text input for symptoms.
- **Logic**: If Groq flags "Critical" (Severity > 8), trigger **Emergency Protocol**.

### 3. Emergency Protocol
- **Immediate Action**: Redirect to Bed Booking Hub.
- **Hospital Selection**: Automatically identifies the closest hospital based on patient home location and distance logic.
- **RPA Bridge**: Triggers **UiPath Orchestrator API** to send high-priority emails to doctors/hospitals.

### 4. Reward Loop (Gamification & Commerce)
- **Health Credits**: Earn coins for water/meds compliance.
- **Local Directory**: Redeem credits for discounts at small local pharmacies/healthy cafes.

## Technical Stack
- **Frontend**: React 19 + Vite 6, Tailwind CSS 4, Framer Motion 12.
- **API (AI)**: Groq (via Environment Variables).
- **Automation**: UiPath Orchestrator API (OData/REST).
- **Icons**: Lucide React.
- **Design Style**: Simple, Clean, Medical Blue / Wellness Green palette.

## Verification Plan
1. **Triage Test**: Confirm Groq identifies "Chest Pain" vs "Mild Cold" correctly.
2. **Distance Logic**: Verify closest hospital selection in mock list.
3. **RPA Trigger**: Mock/Verify Orchestrator API call success.
4. **Fidelity Tracking**: Confirm "Missed" dose logic updates the UI correctly.
