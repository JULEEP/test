// models/SpinConfig.js
import mongoose from "mongoose";

const spinConfigSchema = new mongoose.Schema(
  {
    dailySpinLimit: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

const SpinConfig = mongoose.model("SpinConfig", spinConfigSchema);
export default SpinConfig;
