// Ported from the prototype's PEOPLE sample data.
export interface Person { id: string; name: string; img: string; type: 'Team' | 'Candidate'; ws: string; title: string; ai: number; sims: number; trainH: number; simH: number; last: string; role: string }
export const PEOPLE: Person[] = [
  { id: "priya", name: "Priya Nair", img: "", type: "Team", ws: "Finance", title: "Finance lead", ai: 88, sims: 9, trainH: 14.5, simH: 4.2, last: "Today", role: "Department lead" },
  { id: "jun", name: "Jun Park", img: "", type: "Team", ws: "Platform Engineering", title: "Staff engineer", ai: 83, sims: 8, trainH: 12, simH: 3.8, last: "Today", role: "Department lead" },
  { id: "maya", name: "Maya Lindqvist", img: "", type: "Team", ws: "Leadership", title: "Chief Operating Officer", ai: 74, sims: 8, trainH: 11, simH: 3.4, last: "Today", role: "Owner" },
  { id: "ravi", name: "Ravi Menon", img: "", type: "Team", ws: "Platform Engineering", title: "ML engineer", ai: 79, sims: 7, trainH: 10, simH: 3.2, last: "Today", role: "Builder" },
  { id: "ben", name: "Ben Carter", img: "", type: "Team", ws: "Finance", title: "Financial analyst", ai: 61, sims: 5, trainH: 8, simH: 2.6, last: "Today", role: "Member" },
  { id: "grace", name: "Grace Liu", img: "", type: "Team", ws: "Sales", title: "Sales manager", ai: 72, sims: 6, trainH: 9, simH: 2.9, last: "Yesterday", role: "Admin" },
  { id: "hana", name: "Hana Sato", img: "", type: "Team", ws: "People", title: "People partner", ai: 54, sims: 4, trainH: 5, simH: 1.8, last: "Yesterday", role: "Department lead" },
  { id: "leo", name: "Leo Martins", img: "", type: "Team", ws: "People", title: "Talent recruiter", ai: 59, sims: 4, trainH: 4.5, simH: 1.7, last: "2 days ago", role: "Recruiter" },
  { id: "nadia", name: "Nadia Haddad", img: "", type: "Team", ws: "Finance", title: "AP clerk", ai: 47, sims: 3, trainH: 3.5, simH: 1.2, last: "4 days ago", role: "Member" },
  { id: "marco", name: "Marco Bianchi", img: "", type: "Team", ws: "Operations", title: "Logistics planner", ai: 41, sims: 2, trainH: 2, simH: 0.9, last: "Last week", role: "Member" },
  { id: "kenji", name: "Kenji Watanabe", img: "assets/face-asian-pro.png", type: "Candidate", ws: "Operations", title: "Ops coordinator \u00b7 Nov", ai: 81, sims: 1, trainH: 0, simH: 0.45, last: "16 Oct", role: "Candidate" },
  { id: "amara", name: "Amara Okafor", img: "assets/face-amara.png", type: "Candidate", ws: "Finance", title: "Finance analyst \u00b7 Q4", ai: 78, sims: 1, trainH: 0, simH: 0.55, last: "17 Oct", role: "Candidate" },
  { id: "sofia", name: "Sofia Lindgren", img: "", type: "Candidate", ws: "Sales", title: "Sales AE \u00b7 Q4", ai: 74, sims: 1, trainH: 0, simH: 0.5, last: "15 Oct", role: "Candidate" },
  { id: "tomas", name: "Tom\u00e1s Reis", img: "", type: "Team", ws: "Finance", title: "AP analyst", ai: 69, sims: 6, trainH: 9, simH: 3.1, last: "Yesterday", role: "Member" },
  { id: "aisha", name: "Aisha Rahman", img: "", type: "Team", ws: "Operations", title: "Operations manager", ai: 66, sims: 5, trainH: 7, simH: 2.4, last: "2 days ago", role: "Department lead" },
  { id: "daniel", name: "Daniel Brandt", img: "assets/face-daniel.png", type: "Candidate", ws: "Finance", title: "Finance analyst \u00b7 Q4", ai: 62, sims: 1, trainH: 0, simH: 0.58, last: "14 Oct", role: "Candidate" },
  { id: "alex", name: "Alexander Hale", img: "assets/alexander-face.png", type: "Team", ws: "Sales", title: "Head of Sales", ai: 57, sims: 4, trainH: 6.5, simH: 2, last: "3 days ago", role: "Department lead" },
  { id: "owen", name: "Owen Clarke", img: "", type: "Team", ws: "Platform Engineering", title: "Backend engineer", ai: 52, sims: 3, trainH: 4, simH: 1.6, last: "Last week", role: "Member" },
  { id: "claire", name: "Claire Moreau", img: "assets/face-claire.png", type: "Candidate", ws: "Finance", title: "Finance analyst \u00b7 Q4", ai: 44, sims: 1, trainH: 0, simH: 0.48, last: "12 Oct", role: "Candidate" },
  { id: "lena", name: "Lena Fischer", img: "", type: "Team", ws: "Sales", title: "Sales development rep", ai: 35, sims: 2, trainH: 1.5, simH: 0.8, last: "Last week", role: "Member" },
];
