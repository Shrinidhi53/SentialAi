const {
    buildSecurityPrompt
}=require("./llm/prompt-builder");


const findings = [

{
 vulnerability:"SQL Injection",
 severity:"High",
 cwe:"CWE-89",

 evidence:
 "SQL query is built using string concatenation",

 codeContext:
 `
14: const id=req.query.id;
16: const query =
17: "SELECT * FROM users WHERE id=" + id;
 `
}

];


console.log(
    buildSecurityPrompt(findings)
);