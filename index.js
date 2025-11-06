const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const cors = require("cors");
const port = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());
// const logger = (req, res, next) => {
//   console.log("login information");
//   next();
// };

const admin = require("firebase-admin");

const serviceAccount = require("./firebase-smate-del-server.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const verifyWithFirebase = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization) {
    return res.status(401).send({ message: "unauthorizen access" });
  }
  const token = authorization.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.token_email = decoded.email;
    console.log("inside token", decoded);
  } catch (error) {
    return res.status(401).send({ message: "unauthorized access" });
  }

  next();
};

app.get("/", (req, res) => {
  res.send("server is running ");
});

// smatedbsarvernew
// Ma2aJPvTEShFxMqd
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.0pttuht.mongodb.net/?appName=Cluster0`;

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

    const newbd = client.db("new_product");
    const productcollaction = newbd.collection("newProduct");
    const bidsCollaction = newbd.collection("bids");

    app.get("/product", verifyWithFirebase, async (req, res) => {
      const coursore = productcollaction.find();
      const result = await coursore.toArray();
      res.send(result);
    });

    // a singer product find
    app.get("/product/:id", async (req, res) => {
      const id = req.params.id;
      const requar = { _id: new ObjectId(id) };
      const result = await productcollaction.findOne(requar);
      res.send(result);
    });

    //  resuent product for api

    app.get("/resent-product", async (req, res) => {
      const coursore = productcollaction
        .find()
        .sort({ created_at: -1 })
        .limit(6);

      const result = await coursore.toArray();
      res.send(result);
    });

    // app.get("/resent-product", async (req, res) => {
    //   const coursore = productcollaction.find();
    //   const result = await coursore.toArray();
    //   res.send(result);
    // });

    //   new create product api
    app.post("/product", verifyWithFirebase, async (req, res) => {
      console.log("hederis on the post", req.headers);
      const newProduct = req.body;
      const result = await productcollaction.insertOne(newProduct);
      res.send(result);
    });

    // bids product

    // find all bids heair
    app.get("/bids", verifyWithFirebase, async (req, res) => {
      // console.log("heders", req.headers);
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
        if (email !== req.token_email) {
          return res.status(401).send({ message: "unautorizarion access" });
        }
      }
      const coursore = bidsCollaction.find(query).sort({ price_min: -1 });
      const resuent = await coursore.toArray();
      res.send(resuent);
    });

    app.get("/product/bids/:id", async (req, res) => {
      const id = req.params.id;
      const quary = {
        product: id,
      };
      const coursore = bidsCollaction.find(quary).sort({ bid_price: -1 });
      const result = await coursore.toArray();
      res.send(result);
    });

    app.post("/bids", verifyWithFirebase, async (req, res) => {
      const newBids = req.body;
      const result = await bidsCollaction.insertOne(newBids);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`server in running on port${port}`);
});
