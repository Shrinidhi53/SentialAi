const {
    runStaticAnalysis
}=require("./scanner/scanner");


const {
    analyzeFindings
}=require("./llm/analyzer");



async function test(){


    console.log(
        "[TEST] Running scanner..."
    );


const findings = [
    {
        vulnerability: "SQL Injection",
        severity: "High",
        cwe: "CWE-89",
        evidence: "SQL query is built using string concatenation",
        codeContext: `
        const id=req.query.id;
        const query="SELECT * FROM users WHERE id=" + id;
        `
    }
];


    console.log(
        `[TEST] Findings: ${findings.length}`
    );


    const result =
        await analyzeFindings(
            findings
        );


    console.log(
        "\n===== AI RESULT =====\n"
    );


    console.log(
        JSON.stringify(
            result,
            null,
            2
        )
    );


}


test(); 