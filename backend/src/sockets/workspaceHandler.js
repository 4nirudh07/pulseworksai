const workspaceHandler= (io) => {
    joinRoom = async (userId, workspaceId) => {

        const isValid = await Map.findById({ userId: userId, workspaceId: workspaceId });
        if (isValid) {
            return new Error("User is not mapped to this workspace");
        }
        io.in('user${userId}').socketsJoin(`workspace:${workspaceId}`);
    }
    leaveRoom = async (userId, workspaceId) => {
        const isValid = await Map.findById({ userId: userId, workspaceId: workspaceId });
        if (isValid) {
            return new Error("User is not mapped to this workspace");
        }
        io.in('user${userId}').socketsLeave(`workspace:${workspaceId}`);
    }
    broadCastEvent=(workspaceId,eventType,metaData)=>{
        io.to(`work:${workspaceId}`).emit(eventType,metaData);
    }
return{
Room,leaveRoom,broadCastEvent    
}
}