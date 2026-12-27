import express from 'express';
const app = express();
app.get('/', (req, res) => {
    res.send('Hello Bangladesh');
});
// app.listen(3000);
export default app;
