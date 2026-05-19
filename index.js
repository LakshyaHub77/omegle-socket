import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import {v4 as uuid} from 'uuid';
const server=http.createServer()
dotenv.config()

const io=new Server(server,{
    cors:{origin:'https://omegle-lyart.vercel.app/'}
})
const waitingList=[]
const activePairs=new Map()

io.on('connection',(socket)=>{
    console.log(socket.id);


socket.on('start',()=>{
    if(waitingList.includes(socket.id))return
    if(waitingList.length>0){
const partner=waitingList.shift()
const roomId=uuid()
activePairs.set(socket.id,partner)
activePairs.set(partner,socket.id)

socket.emit('matched',{roomId})
socket.to(partner).emit('matched',{roomId})


    }else{
        waitingList.push(socket.id)
        socket.emit('waiting')
    }
})

socket.on("next",()=>{
    handleLeave(socket.id)
})

socket.on("disconnect",()=>handleLeave(socket.id))


function handleLeave(id){
const index=waitingList.indexOf(id)
if(index!==-1){
     waitingList.splice(index,1)
}
const partner=activePairs.get(id)
if(partner){
    io.to(partner).emit("partner_left")
    activePairs.delete(id)
    activePairs.delete(partner)                    
}




}


})


server.listen(process.env.PORT || 5000,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
})