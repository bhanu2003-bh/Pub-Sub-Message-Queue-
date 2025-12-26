import {createClient} from 'redis';

const client = createClient();

async function Join() {
    await client.connect();
    while(true){
        const data  = await client.brPop("Submission",0);
        if(!data) return;
       const json: string = data.element;
        console.log("JSON",json);

       await new Promise(e => setTimeout(e,2000));
    }
}
Join();