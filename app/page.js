'use client'
import { useState, useEffect } from 'react'
import { firestore } from '@/firebase' // Ensure this path is correct
import {
  Box, Modal, Typography, Stack, TextField, Button, Select, MenuItem,
  Grid, Card, CardContent, IconButton, Paper, InputAdornment, Container
} from '@mui/material'
import { Add as AddIcon, Remove as RemoveIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';
import { collection, deleteDoc, doc, getDocs, query, getDoc, setDoc } from "firebase/firestore";

export default function Home() {
  const [inventory, setInventory] = useState([]);
  const [open, setOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('name'); // New state for sorting

  const updateInventory = async () => {
    setLoading(true);
    const snapshot = query(collection(firestore, 'inventory'));
    const docs = await getDocs(snapshot);
    const inventoryList = [];
    docs.forEach((doc) => {
      inventoryList.push({
        name: doc.id,
        ...doc.data(),
      });
    });
    setInventory(inventoryList);
    setLoading(false);
  }

  const addItem = async (item) => {
    if (!item.trim()) return;
    const docRef = doc(collection(firestore, 'inventory'), item.toLowerCase().trim());
    const docSnap = await getDoc(docRef);

    try {
      if (docSnap.exists()) {
        const { quantity } = docSnap.data();
        await setDoc(docRef, { quantity: quantity + 1 });
      } else {
        await setDoc(docRef, { quantity: 1 });
      }
      await updateInventory();
    } catch (error) {
      console.error("Error adding item:", error);
    }
  }

  const removeItem = async (item) => {
    const docRef = doc(collection(firestore, 'inventory'), item.toLowerCase().trim());
    const docSnap = await getDoc(docRef);

    try {
      if (docSnap.exists()) {
        const { quantity } = docSnap.data();
        if (quantity === 1) {
          await deleteDoc(docRef);
        } else {
          await setDoc(docRef, { quantity: quantity - 1 });
        }
      }
      await updateInventory();
    } catch (error) {
      console.error("Error removing item:", error);
    }
  }

  const deleteItem = async (item) => {
    const docRef = doc(collection(firestore, 'inventory'), item.toLowerCase().trim());
    try {
      await deleteDoc(docRef);
      await updateInventory();
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  }

  useEffect(() => {
    updateInventory();
  }, []);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setItemName('');
  }

  // Search filter
  const filteredInventory = inventory.filter(({ name }) => name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Sort inventory based on sortOrder state
  const sortedInventory = [...filteredInventory].sort((a, b) => {
    if (sortOrder === 'name') {
      return a.name.localeCompare(b.name);
    } else {
      return b.quantity - a.quantity;
    }
  });

  // Calculate total number of items
  const totalItems = inventory.reduce((sum, { quantity }) => sum + quantity, 0);

  return (
    <Box
      width="100vw"
      minHeight="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      sx={{
        backgroundColor: '#f5f5f5',
        py: 4
      }}
    >
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4, borderRadius: 2, backgroundColor: 'white' }}>
          <Typography variant="h3" color="primary" textAlign="center" fontWeight="bold" mb={4}>
            iPantry Dashboard
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" mb={4}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleOpen}
              sx={{ px: 4, py: 1.5 }}
            >
              Add New Item
            </Button>

            <Box display="flex" gap={2} flexGrow={1} justifyContent="flex-end">
              <TextField
                variant="outlined"
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 200 }}
              />
              <Select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                size="small"
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="name">Sort by Name</MenuItem>
                <MenuItem value="quantity">Sort by Quantity</MenuItem>
              </Select>
            </Box>
          </Stack>

          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} p={2} bgcolor="#e3f2fd" borderRadius={2}>
            <Typography variant="h6" color="text.secondary">
              Total Unique Items: {inventory.length}
            </Typography>
            <Typography variant="h6" color="primary.main" fontWeight="bold">
              Total Quantity: {totalItems}
            </Typography>
          </Box>

          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <Typography variant="h5" color="text.secondary">
                Loading Inventory...
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {sortedInventory.map(({ name, quantity }) => (
                <Grid item xs={12} sm={6} md={4} key={name}>
                  <Card variant="outlined" sx={{ '&:hover': { boxShadow: 4 }, transition: '0.3s' }}>
                    <CardContent>
                      <Typography variant="h5" component="div" fontWeight="500" gutterBottom align="center" noWrap>
                        {name.charAt(0).toUpperCase() + name.slice(1)}
                      </Typography>
                      <Typography sx={{ mb: 2 }} color="text.secondary" align="center" variant="h4">
                        {quantity}
                      </Typography>
                      <Stack direction="row" spacing={1} justifyContent="center" mt={2}>
                        <IconButton
                          color="primary"
                          onClick={() => addItem(name)}
                          aria-label="add"
                          sx={{ border: '1px solid', borderColor: 'primary.main' }}
                        >
                          <AddIcon />
                        </IconButton>
                        <IconButton
                          color="warning"
                          onClick={() => removeItem(name)}
                          aria-label="remove"
                          sx={{ border: '1px solid', borderColor: 'warning.main' }}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => deleteItem(name)}
                          aria-label="delete"
                          sx={{ border: '1px solid', borderColor: 'error.main' }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
              {sortedInventory.length === 0 && !loading && (
                <Grid item xs={12}>
                  <Box p={4} textAlign="center">
                    <Typography variant="body1" color="text.secondary">
                      No items found in your pantry.
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </Paper>
      </Container>

      <Modal open={open} onClose={handleClose}>
        <Box
          position="absolute"
          top="50%"
          left="50%"
          width={{ xs: '90%', sm: 400 }}
          bgcolor="background.paper"
          borderRadius={2}
          boxShadow={24}
          p={4}
          display="flex"
          flexDirection="column"
          gap={3}
          sx={{
            transform: "translate(-50%,-50%)"
          }}
        >
          <Typography variant="h5" fontWeight="bold" textAlign="center">
            Add New Item
          </Typography>
          <Stack width="100%" direction="column" spacing={2}>
            <TextField
              variant="outlined"
              fullWidth
              label="Item Name"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addItem(itemName);
                  handleClose();
                }
              }}
              autoFocus
            />
            <Button
              variant="contained"
              size="large"
              onClick={() => {
                addItem(itemName);
                handleClose();
              }}
              disabled={!itemName.trim()}
            >
              Add to Pantry
            </Button>
          </Stack>
        </Box>
      </Modal>
    </Box>
  )
}
