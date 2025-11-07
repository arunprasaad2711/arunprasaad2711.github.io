// main.js - Step 1: Imports and JSON handling

import Cell from './cell.js';
import config from './config.json' with { type: 'json' };

// Global variables
let currentPuzzleData = null;
let stage = null;
let layer = null;
let GRID = null; // 2D array of Cell objects
let SubgridMap = null; // 2D array for subgrid mapping

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    setupFileUpload();
    setupSolveButton();
});

// Set up solve button functionality
function setupSolveButton() {
    const solveButton = document.getElementById('solveBtn');
    if (solveButton) {
        solveButton.addEventListener('click', handleSolvePuzzle);
    } else {
        console.error('Solve button with id "solveBtn" not found');
    }
}

// Set up file upload functionality
function setupFileUpload() {
    const fileInput = document.getElementById('puzzleFile');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileUpload);
    } else {
        console.error('File input with id "puzzleFile" not found');
    }
}

// Handle file upload
async function handleFileUpload(event) {

    const file = event.target.files[0];
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    try {
        console.log('Loading file:', file.name);
        
        // Read the uploaded JSON file
        const text = await file.text();
        const userPuzzleData = JSON.parse(text);
        
        console.log('User puzzle data:', userPuzzleData);
        
        // Merge with fallback JSON
        const mergedPuzzleData = await loadAndMergePuzzleConfig(userPuzzleData);
        
        // Store for later use
        currentPuzzleData = mergedPuzzleData;
        
        console.log('Final merged puzzle data:', currentPuzzleData);
        
        // Step 2: Create Konva canvas with dynamic sizing
        createKonvaCanvas(currentPuzzleData);
        
    } catch (error) {
        console.error('Error processing file:', error);
        alert('Error loading JSON file: ' + error.message);
    }
}

// Load fallback JSON and merge with user data
async function loadAndMergePuzzleConfig(userPuzzleData = null) {
    try {
        // Load the fallback configuration
        console.log('Loading fallback configuration...');
        const response = await fetch('js/puzzlefallback.json');
        
        if (!response.ok) {
            throw new Error(`Failed to load fallback config: ${response.status}`);
        }
        
        const defaultConfig = await response.json();
        console.log('Default config loaded:', defaultConfig);
        
        // If no user data provided, return defaults
        if (!userPuzzleData) {
            console.log('No user data, using defaults');
            return defaultConfig;
        }
        
        // Merge user config with defaults
        const finalConfig = deepMerge(defaultConfig, userPuzzleData);
        
        console.log('Configuration merged successfully');
        return finalConfig;
        
    } catch (error) {
        console.error('Error loading puzzle configuration:', error);
        throw error;
    }
}

// Deep merge function
function deepMerge(defaultConfig, userConfig) {
    // Handle null or undefined cases
    if (!userConfig) return defaultConfig;
    if (!defaultConfig) return userConfig;
    
    // If userConfig is not an object, return it (primitive override)
    if (typeof userConfig !== 'object' || userConfig === null) {
        return userConfig;
    }
    
    // If defaultConfig is not an object, return userConfig
    if (typeof defaultConfig !== 'object' || defaultConfig === null) {
        return userConfig;
    }
    
    // Handle arrays - replace entirely rather than merge
    if (Array.isArray(userConfig)) {
        return userConfig;
    }
    
    if (Array.isArray(defaultConfig)) {
        return userConfig;
    }
    
    // Create a new object to avoid mutating the original
    const result = { ...defaultConfig };
    
    // Iterate through all properties in userConfig
    for (const key in userConfig) {
        if (userConfig.hasOwnProperty(key)) {
            if (key in defaultConfig) {
                // Recursively merge nested objects
                result[key] = deepMerge(defaultConfig[key], userConfig[key]);
            } else {
                // Add new properties from userConfig
                result[key] = userConfig[key];
            }
        }
    }
    
    return result;
}

// Step 2: Create Konva canvas with dynamic sizing
function createKonvaCanvas(puzzleData) {
    try {
        console.log('Creating Konva canvas...');
        
        // Extract puzzle dimensions from Matrix
        const nRows = puzzleData.Matrix.length;
        const nCols = puzzleData.Matrix[0].length;
        
        console.log(`Puzzle dimensions: ${nRows} rows × ${nCols} cols`);
        
        // Calculate canvas size dynamically
        const squareLength = config.board.squareLength;
        const canvasWidth = squareLength * (nCols + 2);
        const canvasHeight = squareLength * (nRows + 2);
        
        console.log(`Canvas size: ${canvasWidth}px × ${canvasHeight}px (square size: ${squareLength}px)`);
        
        // Destroy existing stage if it exists
        if (stage) {
            console.log('Destroying existing stage...');
            stage.destroy();
        }
        
        // Create new Konva stage with dynamic dimensions
        stage = new Konva.Stage({
            container: 'container',
            width: canvasWidth,
            height: canvasHeight
        });
        
        // Create layer
        layer = new Konva.Layer();
        stage.add(layer);
        
        console.log('Konva canvas created successfully');
        
        // TODO: Step 3 will be creating the Cell grid here
        createCellGrid(puzzleData, nRows, nCols);
        
        return { stage, layer, nRows, nCols };
        
    } catch (error) {
        console.error('Error creating Konva canvas:', error);
        throw error;
    }
}

// Step 3: Create Cell grid and SubgridMap
function createCellGrid(puzzleData, nRows, nCols) {
    try {
        console.log('Creating Cell grid...');
        
        // Initialize 2D arrays
        GRID = [];
        SubgridMap = [];
        
        // Create GRID - 2D array of Cell objects
        for (let row = 0; row < nRows; row++) {
            GRID[row] = [];
            for (let col = 0; col < nCols; col++) {
                const cell = new Cell(layer, false, row, col, nRows, nCols);
                GRID[row][col] = cell;
            }
        }
        
        console.log(`Created ${nRows}×${nCols} cell grid`);
        
        // Generate or use provided SubgridMap
        if (puzzleData.SubgridMap && puzzleData.SubgridMap.length > 0) {
            console.log('Using provided SubgridMap');
            SubgridMap = puzzleData.SubgridMap;
        } else {
            console.log('Generating classic SubgridMap');
            SubgridMap = generateClassicSubgridMap(puzzleData, nRows, nCols);
            puzzleData.SubgridMap = SubgridMap; // Add it to puzzleData!
        }
        
        console.log('SubgridMap:', SubgridMap);
        
        // Draw the basic grid
        layer.draw();
        
        // TODO: Step 4 will be applying subgrid styling here
        applySubgridWallStyling(puzzleData, GRID, SubgridMap, nRows, nCols);
        
        return { GRID, SubgridMap };
        
    } catch (error) {
        console.error('Error creating Cell grid:', error);
        throw error;
    }
}

// Generate classic sudoku SubgridMap
function generateClassicSubgridMap(puzzleData, nRows, nCols) {
    console.log('Generating classic subgrid map...');
    
    // Get OrderRow and OrderCol from puzzle data
    const orderRow = puzzleData.OrderRow || 3;
    const orderCol = puzzleData.OrderCol || 3;
    
    console.log(`Subgrid dimensions: ${orderRow} × ${orderCol}`);
    
    // Initialize SubgridMap as 2D array
    const subgridMap = [];
    for (let i = 0; i < nRows; i++) {
        subgridMap[i] = [];
    }
    
    // Fill SubgridMap using the same logic as Python
    for (let i = 0; i < nRows; i++) {
        for (let j = 0; j < nCols; j++) {
            const subgrid_row = Math.floor(i / orderRow);
            const subgrid_col = Math.floor(j / orderCol);
            const fullOrder = Math.max(nRows, nCols); // Assuming square grid for classic sudoku
            const subgrid_id = subgrid_row * Math.floor(fullOrder / orderCol) + subgrid_col + 1;
            
            subgridMap[i][j] = subgrid_id;
        }
    }
    
    console.log('Generated SubgridMap:', subgridMap);
    return subgridMap;
}

// Step 4: Apply subgrid wall differentiation  
function applySubgridWallStyling(puzzleData, GRID, SubgridMap, nRows, nCols) {
    try {
        console.log('Applying subgrid wall styling...');
        
        const BLACK = config.colours.black;
        
        for (let i = 0; i < nRows; i++) {
            for (let j = 0; j < nCols; j++) {
                const current_id = SubgridMap[i][j];
                
                if (current_id === 0) {
                    GRID[i][j].PathColour = BLACK;
                } else {
                    // Check neighbors and update walls
                    if (i > 0) {  // North neighbor
                        if (SubgridMap[i - 1][j] === current_id) {
                            GRID[i][j].WallBools["N"] = false;
                        }
                    }
                    if (i < nRows - 1) {  // South neighbor
                        if (SubgridMap[i + 1][j] === current_id) {
                            GRID[i][j].WallBools["S"] = false;
                        }
                    }
                    if (j > 0) {  // West neighbor
                        if (SubgridMap[i][j - 1] === current_id) {
                            GRID[i][j].WallBools["W"] = false;
                        }
                    }
                    if (j < nCols - 1) {  // East neighbor
                        if (SubgridMap[i][j + 1] === current_id) {
                            GRID[i][j].WallBools["E"] = false;
                        }
                    }
                }
            }
        }
        
        // Now redraw all cells with updated wall settings
        console.log('Redrawing cells with new wall configuration...');
        
        // Clear the layer
        layer.destroyChildren();
        
        // Redraw all cells with their new wall settings
        for (let i = 0; i < nRows; i++) {
            for (let j = 0; j < nCols; j++) {
                GRID[i][j].DrawBlock(); // This will use the updated WallBools
            }
        }
        
        // Draw everything
        layer.draw();
        
        console.log('Subgrid wall styling applied successfully');

        // Step 6: Draw the given numbers
        drawGivens(puzzleData, GRID, nRows, nCols);
        
    } catch (error) {
        console.error('Error applying subgrid wall styling:', error);
        throw error;
    }
}

// Step 6: Draw the given numbers from Matrix
function drawGivens(puzzleData, GRID, nRows, nCols) {
    try {
        console.log('Drawing given numbers...');
        
        const matrix = puzzleData.Matrix;
        const BLACK = config.colours.black;
        
        let givenCount = 0;
        
        for (let i = 0; i < nRows; i++) {
            for (let j = 0; j < nCols; j++) {
                const value = matrix[i][j];
                
                // Skip if entry is 0 (empty cell)
                if (value === 0) {
                    continue;
                }
                
                // Draw the given number
                GRID[i][j].DrawCentreText(String(value), BLACK, 1); // size priority 1 = large font
                givenCount++;
            }
        }
        
        console.log(`Drew ${givenCount} given numbers`);
        
        // Redraw layer to show the numbers
        layer.draw();
        
    } catch (error) {
        console.error('Error drawing given numbers:', error);
        throw error;
    }
}

// Step 7: Handle solving the puzzle
async function handleSolvePuzzle() {
    try {
        if (!currentPuzzleData) {
            alert('Please upload a puzzle JSON file first');
            return;
        }
        
        console.log('Solving puzzle...');
        
        // Disable solve button during solving
        const solveButton = document.getElementById('solveBtn');
        const originalText = solveButton.textContent;
        solveButton.disabled = true;
        solveButton.textContent = 'Solving...';
        
        // Step 7.1: Send puzzle to backend
        const solution = await sendPuzzleToBackend(currentPuzzleData);
        
        // Step 7.2: Update puzzle with solution
        if (solution && solution.success && solution.solutions && solution.solutions.length > 0) {

            const currentSolutions = solution.solutions;
            const currentSolutionIndex = 0;
            
            console.log(`Found ${solution.solutions.length} solution(s)`);
            updatePuzzleWithSolution(currentSolutions[currentSolutionIndex], currentPuzzleData.Matrix, GRID);
            
            // Show solution navigation if multiple solutions exist
            if (solution.solutions.length > 1) {
                showSolutionNavigation(solution.solutions.length);
            }
        } else {
            alert('No solution found or error from backend');
        }
        
        // Re-enable solve button
        solveButton.disabled = false;
        solveButton.textContent = originalText;
        
    } catch (error) {
        console.error('Error solving puzzle:', error);
        alert('Error solving puzzle: ' + error.message);
        
        // Re-enable solve button on error
        const solveButton = document.getElementById('solveBtn');
        solveButton.disabled = false;
        solveButton.textContent = 'Solve Puzzle';
    }
}

// Step 7.1: Send puzzle configuration to backend
async function sendPuzzleToBackend(puzzleData) {
    try {
        console.log('Sending puzzle to backend...');
        
        // Replace with your actual backend URL
        // const BACKEND_URL = 'http://localhost:8000/solve'; // Adjust this to your FastAPI endpoint
        const BACKEND_URL = 'https://puzzle-solver-suite.vercel.app/solve'; // Adjust this to your FastAPI endpoint
        
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(puzzleData)
        });
        
        if (!response.ok) {
            throw new Error(`Backend responded with status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Backend response:', result);
        
        return result;
        
    } catch (error) {
        console.error('Error communicating with backend:', error);
        throw error;
    }
}

// Step 7.2: Update puzzle with solution (new numbers in blue)
function updatePuzzleWithSolution(solutionMatrix, originalMatrix, GRID) {
    try {
        console.log('Updating puzzle with solution...');
        
        const BLUE = config.colours.blue; // Blue color for solution numbers
        const nRows = originalMatrix.length;
        const nCols = originalMatrix[0].length;
        
        let solutionCount = 0;
        
        for (let i = 0; i < nRows; i++) {
            for (let j = 0; j < nCols; j++) {
                const originalValue = originalMatrix[i][j];
                const solutionValue = solutionMatrix[i][j];
                
                // Only draw if this was originally empty (0) but now has a solution
                if (originalValue === 0 && solutionValue !== 0) {
                    GRID[i][j].DrawCentreText(String(solutionValue), BLUE, 1);
                    solutionCount++;
                }
            }
        }
        
        console.log(`Drew ${solutionCount} solution numbers in blue`);
        
        // Redraw layer to show the solution
        layer.draw();
        
    } catch (error) {
        console.error('Error updating puzzle with solution:', error);
        throw error;
    }
}