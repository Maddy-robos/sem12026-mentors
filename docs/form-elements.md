# Mentor Selection Form — Google Form Recreation Prompt

Use this document to recreate the SEM12026 Mentor Selection Form as a Google Form. It contains the complete form structure, all options, every mentor choice per language+region combination, and validation rules.

---

## Form Title

**Mentor Selection Form | SEM12026**

## Form Description

Select your mentor based on your language, region, and availability. Slots are first-come, first-served.

---

## Section 1: Already Submitted?

> Purpose: Let students check if they have already submitted. In Google Forms, this can be an optional informational section or omitted (Google Forms has built-in "Limit to 1 response" via settings).

- **Email Address** (Short answer, optional)
  - Placeholder: `your.email@example.com`
  - Description: "Enter your email to check if you've already submitted"
  - Validation: Must contain "@"

---

## Section 2: Your Details

### Field 1: Preferred Language

- **Type:** Dropdown (required)
- **Options (in exact order):**
  1. English
  2. Hindi
  3. Hindi+Gujarati
  4. Hindi+Marathi

### Field 2: Your Region

- **Type:** Dropdown (required)
- **Options (in exact order):**
  1. India
  2. USA/Canada
  3. UK/Europe/Africa
  4. Australia/NZ

> **Google Forms Note:** Use "Go to section based on answer" on the Language field to route users to the correct mentor section. Since Google Forms only supports branching on one question per section, you may need to create intermediate sections that branch on Region within each Language path.

---

## Section 3: Mentor Selection

Below are **all 13 valid language + region combinations** with their mentor choices. Each combination should be its own Google Form section, reached via conditional branching from Section 2.

For each mentor option, the format is:
**MentorName — Schedule (Capacity: X)**

---

### 3.1: English + India

**Mentors (in order):**

1. **Ketevan** — Fri 7:00 PM IST (Capacity: 40)
2. **Puja S Raj** — Wed 8:00 PM IST (Capacity: 40)
3. **Prabhav** — Sat 4:00 PM IST (Capacity: 20)
4. **Ishvin** — Wed 8:00 PM IST (Capacity: 40)
5. **Madhavan** — Thu 5:00 AM IST (Capacity: 40) `[Brahma Muhurtha]`
6. **Tanaya** — Fri 3:30 PM IST (Fri 11:00 AM BST) (Capacity: 40)
7. **Ramesh** — Mon 8:30 PM IST (Capacity: 40)

---

### 3.2: English + USA/Canada

**Mentors (in order):**

1. **Madhavan** — Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST) (Capacity: 40) `[Brahma Muhurtha]`
2. **Ashish** — Thu 3:00 PM EST / 12:00 PM PST (Thu 8:00 PM BST) (Capacity: 40)
3. **Ketevan** — Fri 9:30 AM EST / 6:30 AM PST (Fri 7:00 PM IST) (Capacity: 40)

---

### 3.3: English + UK/Europe/Africa

**Mentors (in order):**

1. **Ashish** — Thu 8:00 PM BST (Capacity: 40)
2. **Prabhav** — Sat 11:30 AM BST (Sat 4:00 PM IST) (Capacity: 20)
3. **Tanaya** — Fri 11:00 AM BST (Capacity: 40)

---

### 3.4: English + Australia/NZ

**Mentors (in order):**

1. **Tanaya** — Fri ~8:00 PM AEST (Fri 11:00 AM BST) (Capacity: 40)
2. **Prabhav** — Sat 8:30 PM AEST (Sat 4:00 PM IST) (Capacity: 20)

---

### 3.5: Hindi + India

**Mentors (in order):**

1. **Kishore** — Thu 5:00 AM IST (Capacity: 40) `[Brahma Muhurtha]`

---

### 3.6: Hindi + USA/Canada

**Mentors (in order):**

1. **Kishore** — Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST) (Capacity: 40) `[Brahma Muhurtha]`

---

### 3.7: Hindi + UK/Europe/Africa

**Mentors (in order):**

1. **Kishore** — Thu 12:30 AM BST (Thu 5:00 AM IST) (Capacity: 40) `[Brahma Muhurtha]`

---

### 3.8: Hindi + Australia/NZ

**Mentors (in order):**

1. **Kishore** — Thu 9:30 AM AEST (Thu 5:00 AM IST) (Capacity: 40) `[Brahma Muhurtha]`

---

### 3.9: Hindi+Gujarati + India

**Mentors (in order):**

1. **Prabhav (Hindi+Gujarati)** — Thu 9:30 PM IST (Capacity: 20)

---

### 3.10: Hindi+Marathi + India

**Mentors (in order):**

1. **Chinmay** — Thu 8:30 PM IST (Capacity: 40)

---

### 3.11: Hindi+Marathi + USA/Canada

**Mentors (in order):**

1. **Chinmay** — Thu 11:00 AM EST / 8:00 AM PST (Thu 8:30 PM IST) (Capacity: 40)

---

### 3.12: Hindi+Marathi + UK/Europe/Africa

**Mentors (in order):**

1. **Chinmay** — Thu 4:00 PM BST (Thu 8:30 PM IST) (Capacity: 40)

---

### 3.13: Hindi+Marathi + Australia/NZ

**Mentors (in order):**

1. **Chinmay** — Fri 1:00 AM AEST (Thu 8:30 PM IST) (Capacity: 40)

---

## Section 4: Your Information

### Field 1: Full Name

- **Type:** Short answer (required)
- **Placeholder:** "Your full name"
- **Validation:** Must not be empty

### Field 2: Email Address

- **Type:** Short answer (required)
- **Placeholder:** "your.email@example.com"
- **Validation:** Must contain "@" (use Google Forms email validation)
- **Note:** In the app, email must be unique (one submission per email). In Google Forms, enable "Limit to 1 response" in Settings and require sign-in, or use a post-processing script to check duplicates.

### Field 3: Timezone Confirmation

- **Type:** Checkbox (required)
- **Label:** "I have selected a mentor suitable for my time zone"
- **Validation:** Must be checked

### Field 4: Attendance Confirmation

- **Type:** Checkbox (required)
- **Label:** "I will attend sessions consistently"
- **Validation:** Must be checked

---

## Section 5: Submission Confirmation

**Confirmation message:**
"Thank you! Your mentor selection has been recorded. See you at your session!"

---

## Invalid Combinations

The following language + region combinations have **no mentors available** and should show a message: "No mentors available for this language + region combination. Please contact the organizers."

- Hindi+Gujarati + USA/Canada
- Hindi+Gujarati + UK/Europe/Africa
- Hindi+Gujarati + Australia/NZ

---

## Reference: Complete Mentor Data

| # | Mentor Name | Languages | Regions | Capacity | Tag |
|---|-------------|-----------|---------|----------|-----|
| 1 | Ketevan | English | India, USA/Canada | 40 | — |
| 2 | Puja S Raj | English | India | 40 | — |
| 3 | Prabhav | English | India, UK/Europe/Africa, Australia/NZ | 20 | — |
| 4 | Prabhav (Hindi+Gujarati) | Hindi+Gujarati | India | 20 | — |
| 5 | Ishvin | English | India | 40 | — |
| 6 | Madhavan | English | India, USA/Canada | 40 | Brahma Muhurtha |
| 7 | Kishore | Hindi | India, USA/Canada, UK/Europe/Africa, Australia/NZ | 40 | Brahma Muhurtha |
| 8 | Chinmay | Hindi+Marathi | India, USA/Canada, UK/Europe/Africa, Australia/NZ | 40 | — |
| 9 | Ashish | English | UK/Europe/Africa, USA/Canada | 40 | — |
| 10 | Tanaya | English | India, UK/Europe/Africa, Australia/NZ | 40 | — |
| 11 | Ramesh | English | India | 40 | — |

### Full Schedule Reference

| Mentor | Region | Schedule |
|--------|--------|----------|
| Ketevan | India | Fri 7:00 PM IST |
| Ketevan | USA/Canada | Fri 9:30 AM EST / 6:30 AM PST (Fri 7:00 PM IST) |
| Puja S Raj | India | Wed 8:00 PM IST |
| Prabhav | India | Sat 4:00 PM IST |
| Prabhav | UK/Europe/Africa | Sat 11:30 AM BST (Sat 4:00 PM IST) |
| Prabhav | Australia/NZ | Sat 8:30 PM AEST (Sat 4:00 PM IST) |
| Prabhav (Hindi+Gujarati) | India | Thu 9:30 PM IST |
| Ishvin | India | Wed 8:00 PM IST |
| Madhavan | India | Thu 5:00 AM IST |
| Madhavan | USA/Canada | Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST) |
| Kishore | India | Thu 5:00 AM IST |
| Kishore | USA/Canada | Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST) |
| Kishore | UK/Europe/Africa | Thu 12:30 AM BST (Thu 5:00 AM IST) |
| Kishore | Australia/NZ | Thu 9:30 AM AEST (Thu 5:00 AM IST) |
| Chinmay | India | Thu 8:30 PM IST |
| Chinmay | USA/Canada | Thu 11:00 AM EST / 8:00 AM PST (Thu 8:30 PM IST) |
| Chinmay | UK/Europe/Africa | Thu 4:00 PM BST (Thu 8:30 PM IST) |
| Chinmay | Australia/NZ | Fri 1:00 AM AEST (Thu 8:30 PM IST) |
| Ashish | UK/Europe/Africa | Thu 8:00 PM BST |
| Ashish | USA/Canada | Thu 3:00 PM EST / 12:00 PM PST (Thu 8:00 PM BST) |
| Tanaya | India | Fri 3:30 PM IST (Fri 11:00 AM BST) |
| Tanaya | UK/Europe/Africa | Fri 11:00 AM BST |
| Tanaya | Australia/NZ | Fri ~8:00 PM AEST (Fri 11:00 AM BST) |
| Ramesh | India | Mon 8:30 PM IST |

---

## Google Forms Limitations

- **No real-time capacity tracking:** Google Forms cannot dynamically hide mentors when slots fill up. Consider using a Google Apps Script to close the form or remove options when capacity is reached.
- **Conditional branching:** Google Forms supports "Go to section based on answer" but only on one question per section. You will need intermediate sections to branch on both Language and Region.
- **Duplicate prevention:** Use "Limit to 1 response" (requires Google sign-in) or use a post-submission Apps Script to check for duplicate emails.
- **No live slot counts:** The app shows remaining slots in real time. In Google Forms, you can periodically update the description text manually or via script.
