const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const shortid = require("shortid");
const fs = require("fs/promises");
const path = require("path");
const { writeFile } = require("fs");

const dblocation = path.resolve("data.json");

const app = express();
app.use(cors());
//app.use(morgan());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

//find player by id
app.get("/:id", async (req, res) => {
  const id = req.params.id;

  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);
  const player = players.find((item) => item.id == id);

  if (!player) {
    res.status(404).json({ msg: "player not found!" });
  }
  res.status(200).json(player);
});

// update player by id
app.patch("/:id", async (req, res) => {
  const id = req.params.id;
  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);
  const player = players.find((item) => item.id == id);

  if (!player) {
    res.status(404).json("Player not found");
  }

  player.name = req.body.name || player.name;
  player.country = req.body.country || player.country;

  await fs.writeFile(dblocation, JSON.stringify(players));
  res.status(200).json(player);
});

//update or create by id
app.put("/:id", async (req, res) => {
  const id = req.params.id;
  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);
  let player = players.find((item) => item.id == id);

  if (!player) {
    player = {
      ...req.body,
      id: shortid.generate(),
    };
    players.push(player);

    await fs.writeFile(dblocation, JSON.stringify(players));
    res.status(201).json(player);
  } else {
    player.name = req.body.name || player.name;
    player.country = req.body.country || player.country;
    await fs.writeFile(dblocation, JSON.stringify(players));
    res.status(200).json(player);
  }
});

//delete player by id
app.delete("/:id", async (req, res) => {
  const id = req.params.id;
  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);

  const player = players.find((item) => item.id == id);
  if (!player) {
    res.status(404).json("Player not found");
  } else {
    const newPlayers = players.filter((item) => item.id !== id);
    await fs.writeFile(dblocation, JSON.stringify(newPlayers));
    res.status(203).json("Player deleted");
  }
});

// create player
app.post("/", async (req, res) => {
  const player = {
    ...req.body,
    id: shortid.generate(),
  };

  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);
  players.push(player);

  await fs.writeFile(dblocation, JSON.stringify(players));
  res.status(201).json(players);
});

// find all players
app.get("/", async (req, res) => {
  const data = await fs.readFile(dblocation);
  const players = JSON.parse(data);
  res.status(201).json(players);
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
  console.log(`localhost:${port}`);
});
