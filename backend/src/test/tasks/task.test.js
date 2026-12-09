import express from "express"
import mongoose from "mongoose"
import taskRouter from "../../routes/tasks.js"
import requireAuth from "../../middlewares/auth.js"
import {describe} from "@jest/globals"
import {MongoMemoryServer} from 'mongo-memory-server';
const app=new express();
app.use(express.json());
app.use("/api/tasks",requireAuth,taskRouter);
const mongodb=MongoMemoryServer.create();
const dbURI=mongodb.getUri();
mongoose.connect(dbURI);
const token=jwt.sign(
    {
        userId:owner,role:"Member"
    },
    'some-random-long-string',
    {
expiresIn:"1d"
    }
)
describe("Test task based API calls/paths",()=>{
    let owner="6b0e8c32f6da86dfb1df1888";
test("Need to create a new task without error", ()=>{
    request(app).
    post("/api/tasks/").
    set({"Authorization":"Bearer <token>"}).
    send({
        "title":"Task 1 from the test API",
        "owner":owner
    });
    expect(response.body.title).toBe("Task 1 from the test API");
    expect(response.body.userId).toBe(owner)
})
})