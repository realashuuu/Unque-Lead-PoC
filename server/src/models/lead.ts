import mongoose, { Document, Schema } from "mongoose";

const leadSchema = new Schema({
  name:{
    type: String,
    required: true,
  },
  email:{
    type: String,
    required :true,
  },
  phone:{
    type: String,
    required :true,
  },
  metaLeadId:{
    type:String,
    unique:true,
    sparse:true,
  },
}, {
  timestamps: true,
});

export const Lead = mongoose.model("Lead", leadSchema);