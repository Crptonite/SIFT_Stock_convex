const cron = require("node-cron");

cron.schedule("0 20 * * *", async () => {
    console.log("Running at 8 PM");

    await fetch("http://localhost:3001/api/market-summary", {
        method: "POST"
    });
});