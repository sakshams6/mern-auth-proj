import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';
import { Container, Box, Typography, Button, TextField, List, ListItem, ListItemText, IconButton, Paper, Divider } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';

const DashboardPage = () => {
    const { currentUser, userRole } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [editingTask, setEditingTask] = useState(null);
    const [updatedTitle, setUpdatedTitle] = useState('');

    useEffect(() => {
        if (currentUser) {
            api.get('/tasks').then(res => setTasks(res.data)).catch(err => console.error("Error fetching tasks:", err));
        }
    }, [currentUser]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        const res = await api.post('/tasks', { title: newTaskTitle });
        setTasks([...tasks, res.data]);
        setNewTaskTitle('');
    };

    const handleEditClick = (task) => {
        setEditingTask(task._id);
        setUpdatedTitle(task.title);
    };

    const handleUpdateTask = async (taskId) => {
        const res = await api.put(`/tasks/${taskId}`, { title: updatedTitle });
        setTasks(tasks.map(task => (task._id === taskId ? res.data : task)));
        setEditingTask(null);
    };

    const handleDeleteTask = async (taskId) => {
        await api.delete(`/tasks/${taskId}`);
        setTasks(tasks.filter(task => task._id !== taskId));
    };

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login');
    };

    if (!currentUser) {
        
        navigate('/login');
        return null;
    }

    return (
        <Container maxWidth="md">
            <Paper elevation={3} sx={{ mt: 4, p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h4">Dashboard</Typography>
                    <Button variant="outlined" onClick={handleLogout}>Log Out</Button>
                </Box>
                <Typography variant="body1" sx={{ mt: 1 }}><strong>Email:</strong> {currentUser.email}</Typography>
                <Typography variant="body1"><strong>Role:</strong> {userRole}</Typography>
                <Divider sx={{ my: 3 }} />

                <Typography variant="h5" gutterBottom>My Tasks</Typography>
                <Box component="form" onSubmit={handleCreateTask} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        size="small"
                        label="New task title"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        required
                    />
                    <Button type="submit" variant="contained">Add Task</Button>
                </Box>

                <List>
                    {tasks.map(task => (
                        <ListItem key={task._id} secondaryAction={
                            <>
                                {editingTask === task._id ? (
                                    <IconButton edge="end" aria-label="save" onClick={() => handleUpdateTask(task._id)}>
                                        <SaveIcon />
                                    </IconButton>
                                ) : (
                                    <IconButton edge="end" aria-label="edit" onClick={() => handleEditClick(task)}>
                                        <EditIcon />
                                    </IconButton>
                                )}
                                {userRole === 'admin' && (
                                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteTask(task._id)} sx={{ ml: 1 }}>
                                        <DeleteIcon />
                                    </IconButton>
                                )}
                            </>
                        }>
                            {editingTask === task._id ? (
                                <TextField
                                    variant="standard"
                                    size="small"
                                    value={updatedTitle}
                                    onChange={(e) => setUpdatedTitle(e.target.value)}
                                    autoFocus
                                />
                            ) : (
                                <ListItemText primary={task.title} />
                            )}
                        </ListItem>
                    ))}
                </List>
            </Paper>
        </Container>
    );
};

export default DashboardPage;