# Candexa — test accounts by login path

Prototype only. No passwords: enter the email on the sign-in screen and press Continue.

| Login path | Email | Lands on |
|---|---|---|
| Super admin | geo@candexa.ai | Usage dashboard: platform totals only, no organisation data (only this address) |
| Admin | maya@northwindlabs.com | Enterprise app, full access |
| Employee | liam.carter@northwindlabs.com | Candexa Open feel inside the Northwind Labs workspace: assigned work, seat quota (10 sims/month), Training & SOPs, workspace leaderboard, own profile. No Contribute |
| Open candidate | amara.okafor@gmail.com, on the Candexa Open sign-in ("practise for a job") | Candexa Open |
| Invited candidate | via invite link, or Founder console → "Open invite flow" | Candidate access flow |

## Routing rules (prototype)

- `geo@candexa.ai` → Super admin. Any other `@candexa.ai` address is refused.
- Personal domains (gmail, yahoo, hotmail, outlook, icloud, proton) never sign in on the enterprise screen. They are sent to the Candexa Open sign-in with the email filled in. Open candidates sign up and sign in there, through practising for a job.
- Work email starting with `maya`, `admin` or `owner` → Admin. Creating a workspace, or Google / Microsoft sign-in → Admin.
- Any other work email → Employee.

In production, the backend should set Admin and Employee from seat and role records, not from the email.
