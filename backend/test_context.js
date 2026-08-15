const {
    getCodeContext
}=require("./scanner/context");


const result =
    getCodeContext(
        "./semgrep-test/vulnerable.js",
        16
    );


console.log(result);