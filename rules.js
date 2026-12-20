// Each row stores a signed vector in the order of the five indicators.
// 0 selects the first policy in a pair. 1 selects the second.
const metrics = [
 ["Equity","Can households with weak connectivity or incomplete records compete for aid?"],
 ["Accountability","Can someone identify, question and correct the reason for a decision?"],
 ["Computing sustainability","How little extra processing does one round of grants require?"],
 ["Privacy","How narrowly does the office collect and expose household information?"],
 ["Timeliness","How quickly can eligible households receive a payment?"]
];
const sources = [
 ["UK Government Digital Service","Assisted digital support: an introduction","https://www.gov.uk/service-manual/helping-people-to-use-your-service/assisted-digital-support-introduction","Reasons people need help online, including access and confidence. Local barriers may differ."],
 ["Human Rights Watch (2023)","World Bank / Jordan: Poverty Targeting Algorithms Harm Rights","https://www.hrw.org/news/2023/06/13/world-bank/jordan-poverty-targeting-algorithms-harm-rights","A documented example of exclusion in automated cash assistance. The case motivates a risk hypothesis for this fictional town."],
 ["Republic of the Philippines (2012)","RA 10173 · Data Privacy Act, sections 11 and 16","https://privacy.gov.ph/DATA-PRIVACY-ACT/","Proportionality, data quality, notice and correction inform the design. The simulator cannot determine legal compliance."],
 ["Green Software Foundation","Software Carbon Intensity Specification","https://sci.greensoftware.foundation/","Energy, grid intensity and hardware matter. Here the functional unit is one aid round. Only relative processing demand is modeled."],
 ["NIST (2023)","AI Risk Management Framework 1.0","https://www.nist.gov/itl/ai-risk-management-framework","Risk management throughout AI use informs oversight and review. The framework supplies no numerical weights."],
 ["World Bank · John Blomquist","Sourcebook on the Foundations of Social Protection Delivery Systems · slides","https://thedocs.worldbank.org/en/doc/994791574377919687-0160022019/original/SPJCC19JLMD4S4DeliverySytemsJobsJohnBlomquist.pdf#page=40","Grievances across the delivery chain help distinguish application barriers from payment and appeal issues."]
];
// Policy label, effects, mechanism, condition, references.
const choices = [
 ["Application channel",
 ["Web only",[-15,0,0,0,5],"Connected applicants skip intake queues. Residents without internet can lose their only entry point.","No informal proxy can apply for the household.",[1]],
 ["Assisted desk",[15,0,0,-5,-5],"A barangay desk restores access for offline residents. Staff see personal details and spend time entering forms.","Staff are trained, reachable and use the same portal as online applicants.",[1,3]]],
 ["Priority for limited slots",
 ["Published checklist",[5,10,0,0,-5],"Visible hardship criteria let households anticipate priority and let staff reconstruct the order. Tied cases slow the queue.","Criteria reflect local needs. A clerk resolves ties using documented evidence.",[2,5]],
 ["AI ranking",[-10,-5,-5,0,10],"Automated sorting speeds a large queue but uses more compute. Informal earners can rank too low when proxies miss hardship, and staff find the order harder to explain.","A fixed, less interpretable model uses imperfect historical proxies. No training occurs during a round.",[2,4,5]]],
 ["Verification data",
 ["Application only",[5,0,5,15,-5],"Households avoid external record mismatches and wider disclosure. Fewer queries save processing, but clerks must verify declarations.","Applicants can supply basic evidence and clerks can check it.",[2,3,4]],
 ["Linked records",[-5,0,-5,-15,10],"Automated checks speed routine cases. Extra queries expose more data and stale address matches can disadvantage renters.","Authorized registries contain useful but sometimes outdated records.",[2,3,4]]],
 ["Before a denial",
 ["Automatic decision",[-5,-10,0,0,10],"Routine cases move quickly. Applicants with unusual circumstances lose an opportunity for a caseworker to catch mistakes.","Staff do not inspect negative decisions before release.",[2,5]],
 ["Officer review",[5,10,0,0,-10],"An accountable officer can override a mistaken denial. Qualified households may wait while cases are checked.","Reviewers have time, authority and access to supporting evidence.",[5,6]]],
 ["After a denial",
 ["Status only",[0,-10,0,0,5],"Short notices save staff time but leave rejected households guessing what went wrong.","No case-specific explanation or internal appeal is offered through the program.",[3,6]],
 ["Reasons & appeal",[5,15,0,0,-5],"Applicants can dispute errors with a named team. Handling disputes takes time before the list closes.","Reasons are accurate, notices are private and appeals arrive before funds run out.",[3,6]]],
 ["Payment processing",
 ["Nightly batch",[0,0,10,0,-10],"Grouping approved payments reduces repeated startup work. Families facing urgent bills wait until the next run.","The server can idle between runs. Each batch has a fixed setup cost.",[4,6]],
 ["On demand",[0,0,-10,0,10],"Households get faster release, with more processing overhead for separate transactions.","Each payment starts a new session and the payment provider is available.",[4,6]]]
];
const pairs = [
 [[0,0,4,1],[0,-5,0,0,0],"An appeal route helps less when offline residents cannot use it. The penalty concerns access to redress after denial.","Appeals use the original intake channel.",[1,6]],
 [[1,1,2,1],[-10,0,0,0,0],"A stale address can lower a renter’s rank even after passing verification. Linking alone only creates a mismatch risk. Ranking reuses that mismatch as a poverty proxy.","The ranker treats inconsistent records as evidence of lower need.",[2,3]],
 [[3,1,4,1],[0,10,0,0,0],"A signed review record gives the appeals team a decision trail to challenge. Either step alone lacks this second check.","An independent appeals officer receives the first reviewer’s notes.",[5,6]],
 [[2,1,5,1],[0,0,-10,0,0],"On-demand release repeats a registry check per payment. A batch can reuse one consolidated snapshot. This is additional work after initial verification.","The payment provider requests fresh confirmation per session and cannot cache it across sessions.",[3,4]],
 [[1,1,3,0],[-5,-5,0,0,0],"Without a reviewer, a misleading AI proxy can pass directly into an unexplained denial. A published checklist remains easier to inspect.","The office has no independent automated audit of ranking errors.",[2,5]]
];
const presets = {"Fast release":[0,1,1,0,0,1],"Local review":[1,0,0,1,1,0],"Mixed policy":[1,1,0,1,1,1]};
function interaction([a,x,b,y]){return choices[a][x+1][0]+" × "+choices[b][y+1][0]}
const direct=choices.flatMap(([title,...opts],i)=>opts.map((r,j)=>["D"+(i+1)+(j?"b":"a"),...r,s=>s[i]===j]));
const extra=pairs.map(([p,...rest],i)=>["I"+(i+1),interaction(p),...rest,s=>s[p[0]]===p[1]&&s[p[2]]===p[3]]);
const rules=direct.concat(extra);
function score(s){
 const active=rules.filter(r=>r[6](s));
 const raw=metrics.map((_,i)=>active.reduce((v,r)=>v+r[2][i],50));
 return {active,raw,values:raw.map(v=>Math.max(0,Math.min(v,100)))};
}
if(typeof module!=="undefined")module.exports={score,presets,rules};
sources.push(
 ["DSWD · Pantawid Pamilyang Pilipino Program","4Ps frequently asked questions","https://pantawid.dswd.gov.ph/faq/","Conditional grants, family eligibility, validation and health, nutrition and education support."],
 ["DSWD · 4Ps","Grievance Redress System","https://pantawidnew.dswd.gov.ph/grievance/","Complaint handling, verification and resolution inform the appeal experiment."],
 ["DSWD · 12 November 2026","AICS assessment and actual needs","https://www.dswd.gov.ph/aics-availment-based-on-clients-actual-needs-not-endorsements-referral-dswd-exec/","Social workers assess individual circumstances and supporting documents. A referral alone does not determine the outcome."],
 ["DSWD · Disaster Response Management","Emergency Cash Transfer","https://drm.dswd.gov.ph/emergency-cash-transfer/","Unconditional cash for disaster-affected households needing support during relief and early recovery."]
);
