require('dotenv').config();
const express = require('express');
const connectdb = require('./config/taskdb');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authroutes');
const cors = require('cors');


const app = express();
app.use(cors({
    origin: process.env.UI_URI, // frontend dev server
}));

app.use(express.json());

app.get('/',(req,res) => {
    res.send('API is running........')
});

app.use('/api/tasks', taskRoutes)
app.use('/api/auth', authRoutes);

// Global error handling
app.use((err,req,res,next) => {
    console.error(err.stack);
    if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({ message: 'Invalid JSON request body.' });
    }
    res.status(500).json({message: 'Internal server error'});
})

const PORT = process.env.PORT || 5003;

const startServer = async()=>{
    await connectdb();
    app.listen(PORT, ()=>{
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();