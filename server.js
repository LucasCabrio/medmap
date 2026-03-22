const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const doctorSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        specialty: { type: String, required: true },
        address: { type: String, required: true },
        phone: { type: String, required: true },
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
    },
    { timestamps: true }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

app.get("/", (req, res) => {
    res.send("API MedMap funcionando");
});

app.post("/doctors", async (req, res) => {
    try {
        const { name, specialty, address, phone, latitude, longitude } = req.body;

        const doctor = new Doctor({
            name,
            specialty,
            address,
            phone,
            latitude,
            longitude,
        });

        const createdDoctor = await doctor.save();
        return res.status(201).json(createdDoctor);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
});

app.post("/doctors/bulk", async (req, res) => {
    try {
        if (!Array.isArray(req.body)) {
            return res.status(400).json({ message: "Request body must be an array of doctors" });
        }

        const insertedDoctors = await Doctor.insertMany(req.body);
        return res.status(201).json(insertedDoctors);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
});

app.get("/doctors", async (req, res) => {
    try {
        const doctors = await Doctor.find();
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.delete("/doctors/:id", async (req, res) => {
    try {
        const deletedDoctor = await Doctor.findByIdAndDelete(req.params.id);

        if (!deletedDoctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        return res.json({ message: "Doctor deleted successfully", doctor: deletedDoctor });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
});

mongoose.connect("mongodb://127.0.0.1:27017/medmap");

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
