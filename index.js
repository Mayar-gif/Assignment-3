// ---------------------What is the Node.js Event Loop?-------------------------------
//  A mechanism that allows Node.js to perform non-blocking I/O by offloading operations.
// ---------------What is Libuv and What Role Does It Play in Node.js?-----------------------
// Libuv is a library used by Node.js to handle asynchronous and non-blocking operations. It provides the Event Loop and Thread Pool and helps Node.js handle tasks such as file system operations, networking, and other I/O operations.
//  --------------------How Does Node.js Handle Asynchronous Operations Under the Hood?---------------------
//  When Node.js starts an asynchronous operation, it does not wait for the operation to finish. The operation is handled by the operating system or Libuv's Thread Pool when necessary. Once it finishes, its callback is placed in the appropriate queue. The Event Loop then moves the callback to the Call Stack when the stack is empty.
// -------------------What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?---------------------
// The Call Stack is a data structure that keeps track of function calls in a program. The Event Queue is a queue that holds callbacks waiting to be executed. The Event Loop is a mechanism that continuously checks the Call Stack and Event Queue, moving callbacks from the Event Queue to the Call Stack when the stack is empty, allowing for non-blocking execution of asynchronous operations.
// -------------------What is the Node.js Thread Pool and How to Set the Thread Pool Size?---------------------
//  The Node.js Thread Pool is a pool of threads that can be used to handle asynchronous operations that cannot be performed in a non-blocking manner, such as file system operations. The default size of the thread pool is 4, but it can be changed by setting the UV_THREADPOOL_SIZE environment variable before starting the Node.js process.
// -------------------How Does Node.js Handle Blocking and Non-Blocking Code Execution?-------------------------
// Node.js uses non-blocking asynchronous operations so the main thread can continue executing other tasks while waiting for I/O operations to finish.
// Blocking code stops the main thread until the operation finishes, while non-blocking code starts the operation and allows Node.js to continue executing other code.
//-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

//Create an API that adds a new user to your users stored in a JSON file.
const fs = require('fs');
const express = require('express');
const app = express();
app.use(express.json());
app.post('/user', (req, res, next) => {
  const newUser = req.body;
  fs.readFile('users.json', 'utf8', (err, data) => {
    if (err) {
      return res.status(500).send('Error reading users file');
    }
    const users = JSON.parse(data);
    const userExists = users.some(user => user.email === newUser.email);
    if (userExists) {
      return res.status(400).send('User with this email already exists');
    }
    let newId = 1;
    if (users.length > 0) {
      newId = Math.max(...users.map(user => user.id)) + 1;
    }
    newUser.id = newId;
    users.push(newUser);
    fs.writeFile('users.json', JSON.stringify(users), (err) => {
      if (err) {
        return res.status(500).send('Error writing users file');
      }
      res.status(201).send('User added successfully');
    });
  });
});


//Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params.
app.patch('/user/:id', (req, res, next) => {
    const userId = Number(req.params.id);
    const updatedData = req.body;
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        const userIndex = users.findIndex(user => user.id === userId);
        if (userIndex === -1) {
            return res.status(404).send('User not found');
        }
        if (updatedData.name !== undefined) {
            users[userIndex].name = updatedData.name;
        }
        if (updatedData.age !== undefined) {
            users[userIndex].age = updatedData.age;
        }
        if (updatedData.email !== undefined) {
            const emailExists = users.some(user => user.email === updatedData.email && user.id !== userId);
            if (emailExists) {
                return res.status(400).send('User with this email already exists');
            }
            users[userIndex].email = updatedData.email;
        }
        fs.writeFile('users.json', JSON.stringify(users), (err) => {
            if (err) {
                return res.status(500).send('Error writing users file');
            }
            res.status(200).send('User updated successfully');
        });
    });
});


//Create an API that deletes a User by ID. The user id should be retrieved from either the request body or optional params.
app.delete('/user/:id', (req, res, next) => {
    const userId = Number(req.params.id);
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        const userIndex = users.findIndex(user => user.id === userId);
        if (userIndex === -1) {
            return res.status(404).send('User not found');
        }
        users.splice(userIndex, 1);
        fs.writeFile('users.json', JSON.stringify(users), (err) => {
            if (err) {
                return res.status(500).send('Error writing users file');
            }
            res.status(200).send('User deleted successfully');
        });
    });
});


//Create an API that gets a user by their name. The name will be provided as a query parameter.
app.get('/user/getByName', (req, res, next) => {
    const userName = req.query.name;
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        const user = users.find(user => user.name === userName);
        if (!user) {
            return res.status(404).send('User not found');
        }
        res.status(200).send(user);
    });
});


//Create an API that gets all users from the JSON file.
app.get('/user', (req, res, next) => {
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        res.status(200).send(users);
    });
});


//Create an API that filters users by minimum age.
app.get('/user/filter', (req, res, next) => {
    const minAge = parseInt(req.query.minAge);
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        const filteredUsers = users.filter(user => user.age >= minAge);
        res.status(200).send(filteredUsers);
    });
});


//Create an API that gets User by ID.
app.get('/user/:id', (req, res, next) => {
    const userId = Number(req.params.id);
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading users file');
        }
        const users = JSON.parse(data);
        const user = users.find(user => user.id === userId);
        if (!user) {
            return res.status(404).send('User not found');
        }
        res.status(200).send(user);
    });
});
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});