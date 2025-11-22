import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express()

//basic configuration.
app.use(express.json({limit: "16kb"}))  //user can able to send the data in json with size of 16kb..
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


///cors configurations
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type","Authorization"],
  }),
);

///import the routes
import healthCheckRouter from "./routes/healthcheck.route.js"
import authRoter from "./routes/auth.routes.js"

app.use("/api/v1/healthcheck",healthCheckRouter)
app.use("/api/v1/auth", authRoter)

app.get("/", (req,res) => {
    res.send("WElcome to basecampy");
})

export default app;

//responsible for the express configuration..