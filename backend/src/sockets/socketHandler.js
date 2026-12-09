const socketHandler=(io) =>{
    io.on("connection",(socket)=>{
        logger.info("A user connected with id"+socket.id);
        socket.on("send_message",(data)=>{
            logger.info("Recieved message: ",data);
            socket.emit("recieved_message",{
                response:"Message recieved successfully",data
            });
        })
        socket.on("disconnect",()=>{
            logger.info("A user disconnected");
        })
    })
}