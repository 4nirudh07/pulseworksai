import winston from "winston";
const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
        winston.format.prettyPrint()
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({
            filename: "error.log",
            level: "error"
        }),
        new winston.transports.File({
            filename: "combined.log"
        })
    ]
});
export default logger;
//logging : it is a mechanism that is used to store or capture the events or activities that happen in the application.
// It is used to track the flow of the application and to debug the application when an error occurs.
// It is also used to monitor the performance of the application and to identify any potential issues that may arise.
// Logging can be done using various logging libraries such as Winston, Bunyan, etc.
// In this code snippet, we are using Winston as our logging library.
// without logging , it is not possible to find the root cause of an issue or a bug