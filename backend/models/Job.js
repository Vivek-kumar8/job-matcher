import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: "Not specified" },
    skillsRequired: { type: [String], default: [] },
    description: { type: String },
    applyLink: { type: String }
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
