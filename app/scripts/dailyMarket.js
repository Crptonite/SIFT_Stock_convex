async function main() {
  await fetch("http://localhost:3001/api/market-summary", {
    method: "POST"
  });

  console.log("Daily market report sent.");
}

main();