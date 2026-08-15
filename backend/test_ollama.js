const {
    askOllama
}=require("./llm/ollama");


async function test(){


    const result =
        await askOllama(
`
Return JSON only.

{
 "status":"working"
}
`
        );


    console.log(result);

}


test();