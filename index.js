require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Mongo URI (from .env)
const uri = process.env.MongoDB_URL;

// Create a MongoClient with a MongoClientOptions object
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const database = client.db("GradlyDataBase");
    const classCollection = database.collection("classCollection");
    const taskCollection = database.collection("taskCollection");

    // POST API
    app.post("/add-class", async (req, res) => {
      const addClass = req.body;
      const result = await classCollection.insertOne(addClass);
      res.send(result);
    });

    // GET API (test)
    app.get("/classes", async (req, res) => {
      const classes = await classCollection.find().toArray();
      res.send(classes);
    });

    app.delete("/classes-delete/:id", async (req, res) => {
      const id = req.params.id;
      const result = await classCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    app.put("/class-infoupdate/:id", async (req, res) => {
      const id = req.params.id;
      const updateinfo = req.body;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updateDoc = {
        $set: updateinfo,
      };
      const result = await classCollection.updateOne(
        filter,
        updateDoc,
        options
      );
      res.send(result);
    });

    app.get("/all-task", async(req, res) =>{
      const task = await taskCollection.find().toArray();
      res.send(task);
    })

    app.post("/added-task", async (req, res) => {
      const addTask = req.body;
      const result = await taskCollection.insertOne(addTask);
      res.send(result);
    });

    app.delete("/task-delete/:id", async (req, res) => {
      const id = req.params.id;
      const result = await taskCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Test connection
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB!");
  } catch (err) {
    console.error("❌ DB Connection Error:", err);
  }
}

run().catch(console.dir);

// Root route
app.get("/", (req, res) => {
  res.send("🚀 Gradly server is running...");
});

// Start server
app.listen(port, () => {
  console.log(`Gradly app listening on port ${port}`);
});
