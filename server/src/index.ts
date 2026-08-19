
import 'dotenv/config';
import express from 'express';
import { connectDatabase } from './database.js';
import { Lead } from './models/lead.js';
import http from 'http';
import { Server } from 'socket.io';

const app = express();

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(app);
const io = new Server(server,{
  cors:{
    origin: '*',
  },
});

app.use(express.json());

io.on('connection' , (socket)=>{
  console.log('A device is connected', socket.id);
  socket.on('disconnect', ()=>{
    console.log('A device is disconnected', socket.id);
  });
});

app.post('/api/leads', async ( req,res )=>{
  try {
    const lead = await Lead.create(req.body);
    io.emit('new-lead', lead);
    res.status(201).json(lead);
  }catch (error){
    console.error("Error creating lead", error);
    res.status(500).json({
      message: "Failed to create lead",
    });
  }
});
app.get ('/api/leads', async(req, res)=>{
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.status(200).json(leads);
  }catch(error){
    console.error(" Error fetching leads", error);
    res.status(500).json({
      message: "Failed to fetch leads",
    });
  }
});

async function startServer(){
  try{
    await connectDatabase();
    server.listen(PORT, ()=>{
    console.log(`Server is running on port:${PORT}`);
    });
  }catch(error){
    console.error("Failed to starting server:", error);
  }
}
startServer();