//% color="#5C406C" icon="\uf1b2" block="敵スポーン管理"
namespace enemySpawner {
    // 前回 findSpawnTile で走査を実行したときのプレイヤータイル座標
    let lastScanCol: number = -999999;
    let lastScanRow: number = -999999;
    let hasScanned: boolean = false;

    // 敵スプライトの速度（反転処理用）
    let enemySpeed: number = 0;

    /**
     * 前回の走査記録をリセットします（マップ切り替えやリトライ時などに利用）
     */
    //% block="チェック記録をリセット"
    export function resetSpawnScanCache(): void {
        lastScanCol = -999999;
        lastScanRow = -999999;
        hasScanned = false;
    }

    /**
     * 前回出現タイルを走査した位置から、プレイヤーが別のタイルに移動したかを返します（if文用）
     * @param playerSprite 基準となるプレイヤースプライト
     */
    //% block="$playerSprite が別のタイルに移動した"
    //% playerSprite.shadow=variables_get
    export function hasPlayerMovedSinceLastScan(playerSprite: Sprite): boolean {
        if (!playerSprite) return false;

        if (!hasScanned) return true;

        const playerTilePos = playerSprite.tilemapLocation();
        return playerTilePos.column !== lastScanCol || playerTilePos.row !== lastScanRow;
    }

    /**
     * プレイヤー位置から左右5列より離れた敵スプライトをデスポーンし、スポーンタイルを復元します
     * @param playerSprite 基準となるプレイヤースプライト
     * @param spawnTileImg 復元するスポーンタイルの画像
     */
    //% block="$playerSprite スプライトから左右5列はなれた敵を消して タイル $spawnTileImg に戻す"
    //% playerSprite.shadow=variables_get
    //% spawnTileImg.shadow=tileset_tile_picker
    export function despawnOffscreenEnemies(playerSprite: Sprite, spawnTileImg: Image): void {
        if (!playerSprite) return;

        const enemies = sprites.allOfKind(SpriteKind.Enemy);
        if (enemies.length <= 0) return;

        const playerTilePos = playerSprite.tilemapLocation();
        const col = playerTilePos.column;

        for (const enemySprite of enemies) {
            const enemyTile = enemySprite.tilemapLocation();
            const enemyCol = enemyTile.column;
            if (enemyCol < col - 5 || enemyCol > col + 5) {
                despawnEnemy(enemySprite, spawnTileImg);
            }
        }
    }

    /**
     * プレイヤー位置から左右5列の範囲で、指定した出現タイルを検出します（見つからない場合は (-1, -1)）
     * 走査実行時にプレイヤーの現在タイル位置を記録します
     * @param playerSprite 基準となるプレイヤースプライト
     * @param spawnTileImg 検出する出現タイルの画像
     * @param scanRange 走査する行数
     */
    //% block="$playerSprite スプライトの左右5列で出現タイル $spawnTileImg を検出 上から $scanRange 行"
    //% playerSprite.shadow=variables_get
    //% spawnTileImg.shadow=tileset_tile_picker
    //% scanRange.defl=7
    export function findSpawnTile(playerSprite: Sprite, spawnTileImg: Image, scanRange: number): tiles.Location {
        if (!playerSprite) {
            return tiles.getTileLocation(-1, -1);
        }

        const playerTilePos = playerSprite.tilemapLocation();
        const currentCol = playerTilePos.column;
        const currentRow = playerTilePos.row;

        // 走査実行時のタイル位置を記録
        lastScanCol = currentCol;
        lastScanRow = currentRow;
        hasScanned = true;

        if (scanRange > 0) {
            for (let row = 0; row < scanRange; row++) {
                const rightTile = tiles.getTileLocation(currentCol + 5, row);
                if (tiles.tileAtLocationEquals(rightTile, spawnTileImg)) {
                    return rightTile;
                }

                const leftTile = tiles.getTileLocation(currentCol - 5, row);
                if (tiles.tileAtLocationEquals(leftTile, spawnTileImg)) {
                    return leftTile;
                }
            }
        }
        return tiles.getTileLocation(-1, -1);
    }

    /**
     * 指定タイル上の出現タイルを透明にし、敵スプライトを生成して配置します
     */
    //% block="敵スプライト $enemySpriteImg を $enemyTilePos タイル座標にスポーン"
    //% enemySpriteImg.shadow=screen_image_picker
    export function spawnEnemy(enemySpriteImg: Image, enemyTilePos: tiles.Location): Sprite {
        if (!enemyTilePos) {
            return null;
        }
        tiles.setTileAt(enemyTilePos, assets.tile`transparency16`);
        const enemySprite = sprites.create(enemySpriteImg, SpriteKind.Enemy);
        tiles.placeOnTile(enemySprite, enemyTilePos);
        return enemySprite;
    }

    /**
     * 指定した敵スプライトを削除し、元のタイルに出現タイルを戻します
     */
    export function despawnEnemy(targetSprite: Sprite, spawnTileImg: Image): void {
        if (!targetSprite) return;
        const loc = targetSprite.tilemapLocation();
        tiles.setTileAt(loc, spawnTileImg);
        sprites.destroy(targetSprite);
    }

    /**
     * 指定列の上から8行目までに一致するタイルを探し、その1つ上の座標を返します
     */
    //% block="$col 列のタイル $targetImg の配置箇所を調べる"
    //% targetImg.shadow=tileset_tile_picker
    export function findPlacementLocation(col: number, targetImg: Image): tiles.Location {
        for (let row = 0; row <= 7; row++) {
            if (tiles.tileAtLocationEquals(tiles.getTileLocation(col, row), targetImg)) {
                return tiles.getTileLocation(col, Math.max(0, row - 1));
            }
        }
        return tiles.getTileLocation(0, -1);
    }

    /**
     * 指定した行よりも下（穴）に落ちた敵スプライトを破棄します
     * @param pitRow 基準となる行番号（この行より大きい行で破棄）
     */
    //% block="$pitRow 行より下に落ちた敵スプライトを破棄"
    //% pitRow.defl=7
    export function destroyEnemiesInPit(pitRow: number = 7): void {
        for (const enemy of sprites.allOfKind(SpriteKind.Enemy)) {
            if (!enemy) continue;
            const loc = enemy.tilemapLocation();
            if (loc && loc.row > pitRow) {
                sprites.destroy(enemy, effects.trail, 500);
            }
        }
    }

    /**
     * 指定した敵スプライトの横移動と左右反転を行います
     */
    //% block="$enemySprite の動きを反転"
    //% enemySprite.shadow=variables_get
    export function flipEnemyDirection(enemySprite: Sprite): void {
        if (!enemySprite) return;
        enemySpeed = enemySprite.vx;
        enemySprite.vx = -1 * enemySpeed;
        enemySprite.image.flipX();
    }

    /**
     * 左右にあるタイルマップの壁設定（isWall）にぶつかった敵スプライトの向きを反転します
     */
    //% block="左右の壁にぶつかった敵スプライトを反転"
    export function reverseEnemiesOnWall(): void {
        for (const enemy of sprites.allOfKind(SpriteKind.Enemy)) {
            if (!enemy) continue;

            enemySpeed = enemy.vx;
            const loc = enemy.tilemapLocation();
            if (!loc) continue;

            if (enemySpeed < 0) {
                const leftTile = tiles.getTileLocation(loc.column - 1, loc.row);
                if (tiles.tileAtLocationIsWall(leftTile)) {
                    flipEnemyDirection(enemy);
                }
            } else if (enemySpeed > 0) {
                const rightTile = tiles.getTileLocation(loc.column + 1, loc.row);
                if (tiles.tileAtLocationIsWall(rightTile)) {
                    flipEnemyDirection(enemy);
                }
            }
        }
    }
}
