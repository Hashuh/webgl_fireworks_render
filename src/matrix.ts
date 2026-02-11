function rotate_matrix(xz_sin:number, xz_cos:number, y_sin:number, y_cos:number):number[]{
	let rotate = [
		xz_cos, y_sin * xz_sin, y_cos * xz_sin, 0.0,
		0.0, y_cos, -y_sin, 0.0,
		-xz_sin, y_sin * xz_cos, y_cos * xz_cos, 0.0,
		0.0, 0.0, 0.0, 1.0];
	
	return rotate;
}

//矩阵乘法
function mul_matrix(a:number[], b:number[]):number[]{
	//a b列主序4*4矩阵 结果是矩阵乘法a*b
	let result : number[] = new Array<number>(16);
	
	//循环中 col row 表示矩阵列与行索引 区分列主序的矩阵表示方式
	for(let col = 0;col < 4;col += 1){
		for(let row = 0;row < 4;row += 1){
			result[col * 4 + row] = a[row] * b[col * 4 + 0] 
							+ a[4 + row] * b[col * 4 + 1]
							+ a[4 * 2 + row] * b[col * 4 + 2]
							+ a[4 * 3 + row] * b[col * 4 + 3];
		}
	}
	
	return result;
}

export {rotate_matrix, mul_matrix};