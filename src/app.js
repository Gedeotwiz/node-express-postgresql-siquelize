import express from "express";
import { StatusCodes } from "http-status-codes";
import "dotenv/config";
import { sequelize } from "./models/index.js";
import router from "./routes/index.js";

const app = express();
app.use(express.json());

app.use("/api/v1", router);

const port = Number(process.env.PORT || 3000);

app.get("/", (req, res) => {
  res.status(StatusCodes.OK).json({ message: "Welcome to the app" });
});

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Database connected successfully");

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    await sequelize.close();
    process.exitCode = 1;
  }
}

startServer();
