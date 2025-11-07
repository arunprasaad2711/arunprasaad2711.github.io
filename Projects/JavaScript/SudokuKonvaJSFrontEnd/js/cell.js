// cell.js

import config from './config.json' with { type: 'json' };

// console.log(config);

export default class Cell
{
    constructor(layer, ChessBoard=false, rowIndex=0, colIndex=0, nRows=10, nCols=10)
    {
        this.master = layer;
        this.row = rowIndex;
        this.col = colIndex;
        this.nRows = nRows;
        this.nCols = nCols;

        this.side = config.board.squareLength;
        this.ChessBoard = ChessBoard;

        this.CellIndex = this.GetCellNumber(this.row, this.col);

        if (!this.ChessBoard)
            this.PathColour = config.colours.pathColour;
        else
            this.PathColour =  (this.row + this.col) % 2 == 0 ? config.colours.chessBoardLight01 :
                                                                config.colours.chessBoardDark01;
        
        this.BlockColour = config.colours.blockColour;
        this.WallWidth = config.board.wallWidth;

        this.nRowOffset = 1;
        this.nColOffset = 1;

        this.xOffset = this.nRowOffset * this.side;
        this.yOffset = this.nColOffset * this.side;

        this.WallBools = {"N":true, 
                          "E":true,
                          "S":true,
                          "W":true};
        
        this.KillerCageWallBools = {"N":false, 
                                    "E":false,
                                    "S":false,
                                    "W":false};
        
        this.FullLeft = this.col*this.side + this.xOffset;
        this.FullTop = this.row*this.side + this.yOffset;
        this.FullRight = (this.col + 1)*this.side + this.xOffset;
        this.FullBottom = (this.row + 1)*this.side + this.yOffset;
        
        this.left = this.FullLeft + this.WallWidth;
        this.top = this.FullTop + this.WallWidth;
        this.bottom = this.FullBottom - this.WallWidth;
        this.right = this.FullRight - this.WallWidth;

        this.width = this.side - 2.0*this.WallWidth;
        this.height = this.side - 2.0*this.WallWidth;

        this.KillerCageLeft = this.FullLeft + 3*this.WallWidth;
        this.KillerCageTop = this.FullTop + 3*this.WallWidth;
        this.KillerCageBottom = this.FullBottom - 3*this.WallWidth;
        this.KillerCageRight = this.FullRight - 3*this.WallWidth;

        this.FullWidth = this.side;
        this.FullHeight = this.side;

        this.fonts = {
            large: { fontFamily: 'Tahoma', fontSize: config.board.fontSizes.large },
            medium: { fontFamily: 'Tahoma', fontSize: config.board.fontSizes.medium },
            small: { fontFamily: 'Tahoma', fontSize: config.board.fontSizes.small }
        };

        this.x = this.left + this.width / 2;
        this.y = this.top + this.height / 2;

        this.DrawBlock();
    }

    DrawBlock() 
    {
        this.DrawRect(this.PathColour);
    }

    DrawRect(colour) 
    {
        // console.log('DrawRect colour:', colour);
        // console.log('PathColour:', this.PathColour);
        // console.log('BlockColour:', this.BlockColour);

        if (!this.ChessBoard) {
            this.surf = new Konva.Rect({
                x: this.left,
                y: this.top,
                width: this.width,
                height: this.height,
                fill: colour,
                stroke: null
            });
            this.master.add(this.surf);
            this.DrawWalls();
        } else {
            this.surf = new Konva.Rect({
                x: this.FullLeft,
                y: this.FullTop,
                width: this.side,
                height: this.side,
                fill: colour,
                stroke: null
            });
            this.master.add(this.surf);
        }
    }

    DrawWalls() 
    {
        const LIGHTGREY = config.colours.lightGrey;

        // console.log('LIGHTGREY:', LIGHTGREY);
        // console.log('WallBools:', this.WallBools);
        
        const NColour = this.WallBools["N"] ? this.BlockColour : LIGHTGREY;
        const EColour = this.WallBools["E"] ? this.BlockColour : LIGHTGREY;
        const SColour = this.WallBools["S"] ? this.BlockColour : LIGHTGREY;
        const WColour = this.WallBools["W"] ? this.BlockColour : LIGHTGREY;

        // console.log('North wall colour:', NColour);
        
        // This will produce a small frizzle at the corners where blocks meet.
        const NEColour = (this.WallBools["N"] || this.WallBools["E"]) ? this.BlockColour : LIGHTGREY;
        const NWColour = (this.WallBools["N"] || this.WallBools["W"]) ? this.BlockColour : LIGHTGREY;
        const SEColour = (this.WallBools["S"] || this.WallBools["E"]) ? this.BlockColour : LIGHTGREY;
        const SWColour = (this.WallBools["S"] || this.WallBools["W"]) ? this.BlockColour : LIGHTGREY;
        
        // Standard walls - no corners. Only walls. Corners filled by blocks
        
        // North Wall
        const northWall = new Konva.Rect({
            x: this.left,
            y: this.FullTop,
            width: this.width,
            height: this.WallWidth,
            fill: NColour,
            stroke: null
        });
        this.master.add(northWall);
        
        // East Wall  
        const eastWall = new Konva.Rect({
            x: this.FullRight - this.WallWidth,
            y: this.top,
            width: this.WallWidth,
            height: this.height,
            fill: EColour,
            stroke: null
        });
        this.master.add(eastWall);
        
        // South Wall
        const southWall = new Konva.Rect({
            x: this.left,
            y: this.FullBottom - this.WallWidth,
            width: this.width,
            height: this.WallWidth,
            fill: SColour,
            stroke: null
        });
        this.master.add(southWall);
        
        // West Wall
        const westWall = new Konva.Rect({
            x: this.FullLeft,
            y: this.top,
            width: this.WallWidth,
            height: this.height,
            fill: WColour,
            stroke: null
        });
        this.master.add(westWall);
        
        // NW Block
        const nwBlock = new Konva.Rect({
            x: this.FullLeft,
            y: this.FullTop,
            width: this.WallWidth,
            height: this.WallWidth,
            fill: NWColour,
            stroke: null
        });
        this.master.add(nwBlock);
        
        // NE Block
        const neBlock = new Konva.Rect({
            x: this.FullRight - this.WallWidth,
            y: this.FullTop,
            width: this.WallWidth,
            height: this.WallWidth,
            fill: NEColour,
            stroke: null
        });
        this.master.add(neBlock);
        
        // SW Block
        const swBlock = new Konva.Rect({
            x: this.FullLeft,
            y: this.FullBottom - this.WallWidth,
            width: this.WallWidth,
            height: this.WallWidth,
            fill: SWColour,
            stroke: null
        });
        this.master.add(swBlock);
        
        // SE Block
        const seBlock = new Konva.Rect({
            x: this.FullRight - this.WallWidth,
            y: this.FullBottom - this.WallWidth,
            width: this.WallWidth,
            height: this.WallWidth,
            fill: SEColour,
            stroke: null
        });
        this.master.add(seBlock);
    }

    DrawKillerCage(GRID, KillerCageMap, colour = null, dashPattern = [5, 5]) 
    {
        if (colour === null) {
            colour = this.BlockColour;
        }
        
        // In Konva, we don't need to convert string colors like pygame's pg.Color()
        // Konva handles hex strings, RGB strings, and named colors directly
        
        const I = this.row;
        const J = this.col;

        const INeg = I - 1;
        const IPos = I + 1;
        const JNeg = J - 1;
        const JPos = J + 1;
        
        const ID = KillerCageMap[I][J]; // Note: JavaScript uses [][] instead of [,]
        const R = KillerCageMap.length;    // Number of rows
        const C = KillerCageMap[0].length; // Number of columns
            
        // North Wall
        if (this.KillerCageWallBools["N"]) {
            let NorthStartPos = [this.KillerCageLeft, this.KillerCageTop];
            let NorthEndPos = [this.KillerCageRight, this.KillerCageTop];
            
            if (JNeg >= 0 && ID === KillerCageMap[I][JNeg]) {
                NorthStartPos[0] = GRID[I][JNeg].KillerCageRight;
            }
            if (JPos < C && ID === KillerCageMap[I][JPos]) {
                NorthEndPos[0] = GRID[I][JPos].KillerCageLeft;
            }
            
            const northLine = new Konva.Line({
                points: [NorthStartPos[0], NorthStartPos[1], NorthEndPos[0], NorthEndPos[1]],
                stroke: colour,
                strokeWidth: this.WallWidth,
                dash: dashPattern
            });
            this.master.add(northLine);
        }
            
        // East Wall
        if (this.KillerCageWallBools["E"]) {
            let EastStartPos = [this.KillerCageRight, this.KillerCageTop];
            let EastEndPos = [this.KillerCageRight, this.KillerCageBottom];
            
            if (INeg >= 0 && ID === KillerCageMap[INeg][J]) {
                EastStartPos[1] = GRID[INeg][J].KillerCageBottom;
            }
            if (IPos < R && ID === KillerCageMap[IPos][J]) {
                EastEndPos[1] = GRID[IPos][J].KillerCageTop;
            }
            
            const eastLine = new Konva.Line({
                points: [EastStartPos[0], EastStartPos[1], EastEndPos[0], EastEndPos[1]],
                stroke: colour,
                strokeWidth: this.WallWidth,
                dash: dashPattern
            });
            this.master.add(eastLine);
        }

        // South Wall
        if (this.KillerCageWallBools["S"]) {
            let SouthStartPos = [this.KillerCageLeft, this.KillerCageBottom];
            let SouthEndPos = [this.KillerCageRight, this.KillerCageBottom];
            
            if (JNeg >= 0 && ID === KillerCageMap[I][JNeg]) {
                SouthStartPos[0] = GRID[I][JNeg].KillerCageRight;
            }
            if (JPos < C && ID === KillerCageMap[I][JPos]) {
                SouthEndPos[0] = GRID[I][JPos].KillerCageLeft;
            }
            
            const southLine = new Konva.Line({
                points: [SouthStartPos[0], SouthStartPos[1], SouthEndPos[0], SouthEndPos[1]],
                stroke: colour,
                strokeWidth: this.WallWidth,
                dash: dashPattern
            });
            this.master.add(southLine);
        }

        // West Wall
        if (this.KillerCageWallBools["W"]) {
            let WestStartPos = [this.KillerCageLeft, this.KillerCageTop];
            let WestEndPos = [this.KillerCageLeft, this.KillerCageBottom];
            
            if (INeg >= 0 && ID === KillerCageMap[INeg][J]) {
                WestStartPos[1] = GRID[INeg][J].KillerCageBottom;
            }
            if (IPos < R && ID === KillerCageMap[IPos][J]) {
                WestEndPos[1] = GRID[IPos][J].KillerCageTop;
            }
            
            const westLine = new Konva.Line({
                points: [WestStartPos[0], WestStartPos[1], WestEndPos[0], WestEndPos[1]],
                stroke: colour,
                strokeWidth: this.WallWidth,
                dash: dashPattern
            });
            this.master.add(westLine);
        }
    }

    // Additional drawing methods for Cell class using Konva.js

    DrawLineToCell(GRID, TargetCellID, colour = null, width = null) 
    {
        if (colour === null) {
            colour = this.BlockColour;
        }
        
        if (width === null) {
            width = 2 * this.WallWidth;
        }
        
        const [I1, J1] = TargetCellID;
        
        const StartPos = [this.x, this.y];
        const EndPos = [GRID[I1][J1].x, GRID[I1][J1].y];
        
        const line = new Konva.Line({
            points: [StartPos[0], StartPos[1], EndPos[0], EndPos[1]],
            stroke: colour,
            strokeWidth: width
        });
        this.master.add(line);
    }

    DrawLineBetweenPoints(StartPos, EndPos, colour = null, width = null) 
    {
        if (colour === null) {
            colour = "#D3D3D3"; // LIGHTGREY equivalent
        }
        
        if (width === null) {
            width = 2 * this.WallWidth;
        }
            
        const line = new Konva.Line({
            points: [StartPos[0], StartPos[1], EndPos[0], EndPos[1]],
            stroke: colour,
            strokeWidth: width
        });
        this.master.add(line);
    }

    DrawCentreText(text = "", colour = null, sizepriority = 1) 
    {
        if (colour === null) {
            colour = this.BlockColour;
        }
        
        let fontConfig;
        if (sizepriority === 1) {
            fontConfig = this.fonts.large;
        } else if (sizepriority === 2) {
            fontConfig = this.fonts.medium;
        } else {
            fontConfig = this.fonts.small;
        }
        
        const textElement = new Konva.Text({
            x: this.x,
            y: this.y,
            text: text,
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        
        // Center the text
        textElement.offsetX(textElement.width() / 2);
        textElement.offsetY(textElement.height() / 2);
        
        this.master.add(textElement);
    }

    DrawTopLeftCornerText(text = '', colour = null, sizepriority = 2) 
    {
        if (colour === null) {
            colour = this.BlockColour;
        }
        
        let fontConfig;
        if (sizepriority === 1) {
            fontConfig = this.fonts.large;
        } else if (sizepriority === 2) {
            fontConfig = this.fonts.medium;
        } else {
            fontConfig = this.fonts.small;
        }
        
        const textElement = new Konva.Text({
            x: this.KillerCageLeft + 6 * this.WallWidth,
            y: this.KillerCageTop + 6 * this.WallWidth,
            text: text,
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        
        // Center the text at the specified point
        textElement.offsetX(textElement.width() / 2);
        textElement.offsetY(textElement.height() / 2);
        
        this.master.add(textElement);
    }

    DrawIndexText(colour) 
    {
        const fontConfig = this.fonts.medium;
        
        // Main "I, J" text at center
        const textElement1 = new Konva.Text({
            x: this.x,
            y: this.y,
            text: 'I, J',
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        textElement1.offsetX(textElement1.width() / 2);
        textElement1.offsetY(textElement1.height() / 2);
        
        // Column text (top right)
        const textElement2 = new Konva.Text({
            x: this.x + 0.3 * this.width,
            y: this.y - 0.3 * this.height,
            text: String(this.col),
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        textElement2.offsetX(textElement2.width() / 2);
        textElement2.offsetY(textElement2.height() / 2);
        
        // Row text (top left)
        const textElement3 = new Konva.Text({
            x: this.x - 0.3 * this.width,
            y: this.y - 0.3 * this.height,
            text: String(this.row),
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        textElement3.offsetX(textElement3.width() / 2);
        textElement3.offsetY(textElement3.height() / 2);
        
        this.master.add(textElement1);
        this.master.add(textElement2);
        this.master.add(textElement3);
    }

    DrawTextAtPoint(text, point, sizepriority = 1, colour = null) 
    {
        if (colour === null) {
            colour = this.BlockColour;
        }
        
        let fontConfig;
        if (sizepriority === 1) {
            fontConfig = this.fonts.large;
        } else if (sizepriority === 2) {
            fontConfig = this.fonts.medium;
        } else {
            fontConfig = this.fonts.small;
        }

        const textElement = new Konva.Text({
            x: point[0],
            y: point[1],
            text: text,
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: colour,
            align: 'center',
            verticalAlign: 'middle'
        });
        
        // Center the text at the point
        textElement.offsetX(textElement.width() / 2);
        textElement.offsetY(textElement.height() / 2);
        
        this.master.add(textElement);
    }

    DrawTextInCircle(text, point) 
    {
        const BLACK = config.colours.black;
        
        // Draw the circle first
        this.DrawCircleAtPoint(point, BLACK, this.side / 2);
        
        // Then draw the text
        const fontConfig = this.fonts.small;
        const textElement = new Konva.Text({
            x: point[0],
            y: point[1],
            text: text,
            fontSize: fontConfig.fontSize,
            fontFamily: fontConfig.fontFamily,
            fill: BLACK,
            align: 'center',
            verticalAlign: 'middle'
        });
        
        textElement.offsetX(textElement.width() / 2);
        textElement.offsetY(textElement.height() / 2);
        
        this.master.add(textElement);
    }

    DrawCircleAtPoint(point, colour = null, radius = null, width = null) 
    {
        if (colour === null) {
            colour = config.colours.lightGrey; // LIGHTGREY
        }
        
        if (width === null) {
            width = this.WallWidth;
        }
        
        if (radius === null) {
            radius = 5 * this.WallWidth;
        }
        
        const circle = new Konva.Circle({
            x: point[0],
            y: point[1],
            radius: radius,
            stroke: colour,
            strokeWidth: width,
            fill: null // Equivalent to pygame's circle with width (outline only)
        });
        
        this.master.add(circle);
    }

    DrawCentreCellCircle(colour = null, width = null) 
    {
        if (colour === null) {
            colour = config.colours.lightGrey;
        }
        
        if (width === null) {
            width = this.WallWidth;
        }
        
        const circle = new Konva.Circle({
            x: this.x,
            y: this.y,
            radius: this.side / 3,
            stroke: colour,
            strokeWidth: width,
            fill: null
        });
        
        this.master.add(circle);
    }

    DrawCentreCellSquare(colour = null, factor = 0.9) 
    {
        if (colour === null) {
            colour = config.colours.lightGrey;
        }
        
        const TopCorner = this.FullTop + (1 - factor) * this.side;
        const LeftCorner = this.FullLeft + (1 - factor) * this.side;
        const Side = (2 * factor - 1) * this.side;
        
        const square = new Konva.Rect({
            x: LeftCorner,
            y: TopCorner,
            width: Side,
            height: Side,
            fill: colour,
            stroke: null
        });
        
        this.master.add(square);
    }

    GetCentre()
    {
        return this.x, this.y;
    }
        
    GetIndex()
    {
        return this.row, this.col;
    }
        
    GetCellIndex(CellNumber)
    {
        j = CellNumber % this.nCols
        i = Math.floor(CellNumber - j)

        return i, j;
    }

    GetCellNumber(i, j)
    {
        return i*this.nCols + j;
    }
}
