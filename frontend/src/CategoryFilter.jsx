const CategoryFilter = ({
    categories,
    parent,
    categoryId,
    onParentChange,
    onCategoryChange,
    page
}) => {
    return (
        <div>
            {/* 상위 카테고리 */}
            <select
                value={parent}
                onChange={(e) => onParentChange(e.target.value)}
            >
                <option value="">전체 카테고리</option>

                {Object.keys(categories).map((name) => (
                    <option key={name} value={name}>
                        {name}
                    </option>
                ))}
            </select>

            {/* 하위 카테고리 */}
            {parent && (
                <select
                    value={categoryId}
                    onChange={(e) => onCategoryChange(e.target.value, page)}
                >
                    <option value="">세부 기술 선택</option>

                    {categories[parent]?.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}

                </select>
            )}
        </div>
    );
};

export default CategoryFilter;