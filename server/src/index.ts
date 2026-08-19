
import 'dotenv/config';
import express from 'express';
import { connectDatabase } from './database.js';
import { Lead } from './models/lead.js';


const app = express();

const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());


app.post('/api/leads', async ( req,res )=>{
  try {
    const lead = await Lead.create(req.body);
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
    app.listen(PORT, ()=>{
    console.log(`Server is running on port:${PORT}`);
    });
  }catch(error){
    console.error("Failed to starting server:", error);
  }
}
startServer();