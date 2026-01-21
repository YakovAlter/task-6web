// [
//  { id: 1, name, shortDescription, ... },
//  { id: 1, name, shortDescription, ... },
//  { id: 2, name, shortDescription, ... },
//  { id: 2, name, shortDescription, ... },
// ]

// [
//  { id: 1, name, shortDescription, ..., count: 1 },
//  { id: 2, name, shortDescription, ..., count: 2 },
// ]
let cart = []

const saveCart = () => {
    localStorage.setItem('electronic_shop_cart', JSON.stringify(cart))
}

const updateCartCounter = () => {
    const cartCounter = document.querySelector('#cart-counter')
    const sum = cart.reduce((acc, cur) => acc + cur.count, 0)
    
    if (cartCounter) {
        if (sum > 0) {
            cartCounter.classList.remove('hide')
            cartCounter.textContent = sum > 9 ? "+9" : sum
        } else {
            cartCounter.classList.add('hide')
        }
    }
}

const addCart = (item) => {
    const existedItem = cart.find(el => el.id == item.id)
    if (existedItem) {
        existedItem.count += 1
    } else {
        cart.push({ ...item, count: 1 });
    }
    
    updateCartCounter()
    saveCart()

    // let sum = 0;
    // for (const el of cart) {
    //     sum += el.count
    // }
}

const createItem = (item) => {
    //  <div class="item"></div>
    const div = document.createElement('div')
    div.classList.add('item');
    div.setAttribute('item-id', item.id)

    // <div class="item-image" style="--bgURL:url(${item.imageUrl})"></div>
    const image = document.createElement('div')
    image.classList.add('item-image')
    image.style = `--bgURL:url(${item.imageUrl})`

    // <div class="item-title">${item.name}</div>
    const title = document.createElement('div')
    title.classList.add('item-title')
    title.textContent = item.name

    // <div class="item-short-description">${item.shortDescription}</div>
    const description = document.createElement('div')
    description.classList.add('item-short-description')
    description.textContent = item.shortDescription

    // <div class="item-rating"></div>
    const bottom = document.createElement('div')
    bottom.classList.add('item-bottom')

    // <div class="item-rating"></div>
    const rating = document.createElement('div')
    rating.classList.add('item-rating')
    rating.textContent = `Rating: ${item.rating}`

    // <div class="item-rating"></div>
    const availableCount = document.createElement('div')
    availableCount.classList.add('item-available-count')
    availableCount.textContent = `Count: ${item.availableCount}`

    // <div class="item-price"></div>
    const price = document.createElement('div')
    price.classList.add('item-price')
    price.textContent = `${item.price} ${item.currency}`

    const add = document.createElement('div')
    add.classList.add('item-add')
    add.textContent = `Add to cart`
    
    if (item.availableCount === 0) {
        add.classList.add('disabled')
    }

    add.addEventListener('click', () => {
        // item.availableCount = item.availableCount - 1
        // item.availableCount--;
        if (item.availableCount == 0) {
            return;
        }

        addCart(item)

        item.availableCount -= 1
        availableCount.textContent = `Count: ${item.availableCount}`

        if (item.availableCount == 0) {
            add.classList.add('disabled')
        }
    })

    bottom.append(rating)
    bottom.append(availableCount)
    bottom.append(price)
    bottom.append(add)

    div.appendChild(image)
    div.appendChild(title)
    div.appendChild(description)
    div.appendChild(bottom)

    return div
}

const setCategoryValues = (data) => {
    // [ 'c1', 'c2', 'c3' ]
    // const allCategories = data.map(el => {
    //     if (allCategories.includes(el)) {
    //         return null;
    //     }
    //     return el.category
    // }).filter(el => el != null)

    // allCategories => [ 'c1', 'c2', 'c1', 'c3' ]
    const allCategories = data.map(el => el.category)

    // allCategoriesSet => {
    //    c1: 1,
    //    c2: 1,
    //    c3: 1,
    //    ...
    // }
    const uniqueCategories = [...new Set(allCategories)]

    const categoryNode = document.querySelector('.category select')

    // uniqueCategories => [ 'c1', 'c2', 'c3' ]
    if (categoryNode) {
        uniqueCategories.forEach(category => {
            const option = document.createElement('option')
            option.textContent = category
            option.value = category
            categoryNode.appendChild(option)
        })
    }
}

const setExtraFunctions = (data) => {
    // [
    //   ['f1', 'f2', 'f3', ...],
    //   ['f1', 'f2', 'f3', ...],
    //   ['f1', 'f2', 'f3', ...]
    //   ...
    // ]
    // const extraFunctions = data.map(el => el.extraFunctions)

    // [
    //  'f1', 'f2', 'f3', ...,
    //  'f1', 'f2', 'f3', ...,
    //  'f1', 'f2', 'f3', ...,
    //   ...
    // ]
    // const extraFunctions = data.map(el => el.extraFunctions).flat()

    // [
    //  'f1', 'f2', 'f3', ...,
    //  'f1', 'f2', 'f3', ...,
    //  'f1', 'f2', 'f3', ...,
    //   ...
    // ]
    const allExtraFunctions = data.flatMap(el => el.extraFunctions)
    const uniqueExtraFunctions = [...new Set(allExtraFunctions)]

    const container = document.querySelector('.extra-functions-container')

    if (container) {
        uniqueExtraFunctions.forEach(extra => {
            const label = document.createElement('label')
            const span = document.createElement('span')
            span.textContent = extra;

            const input = document.createElement('input')
            input.type = 'checkbox'
            input.setAttribute('data', extra)

            label.appendChild(input)
            label.appendChild(span)

            container.appendChild(label)
        })
    }
}

const getAllSelectedExtraFunctions = () => {
    const selectedCheckbox = document.querySelectorAll(
        '.extra-functions-container input[type="checkbox"]:checked'
    )
    const extraFunctions = []
    selectedCheckbox.forEach(checkbox => {
        extraFunctions.push(
            checkbox.getAttribute('data')
        )
    })
    return extraFunctions
}

const filterItems = (data, params) => {
    const {
        searchText,
        priceMin,
        priceMax,
        category,
        rating,
        extraFunctions
    } = params;

    data.forEach(el => {
        const item = document.querySelector(`.item[item-id="${el.id}"]`);
        if (!item) return;

        if (searchText.length) {
            const isTextInName = el.name.toLowerCase()
                .indexOf(searchText.toLowerCase()) !== -1
            const isTextInShorDescription = el.shortDescription.toLowerCase()
                .indexOf(searchText.toLowerCase()) !== -1
            if (!isTextInName && !isTextInShorDescription) {
                // el => add hide
                item.classList.add('hide');
                return;
            }
        }

        // if (priceMin >= 0) {
        //     if (el.price < priceMin) {
        //         // el => add hide
        //         item.classList.add('hide');
        //         return;
        //     }
        // }

        if (priceMin >= 0 && el.price < priceMin) {
            // el => add hide
            item.classList.add('hide');
            return;
        }

        if (priceMax >= 0 && el.price > priceMax) {
            // el => add hide
            item.classList.add('hide');
            return;
        }

        if (category && category !== 'all' && el.category !== category) {
            item.classList.add('hide');
            return;
        }

        if (rating >= 0 && el.rating < rating) {
             item.classList.add('hide');
             return;
        }

        if (extraFunctions && extraFunctions.length) {
            const result = extraFunctions
                .every(extra => el.extraFunctions.includes(extra))
            if (!result) {
                // el => add hide
                item.classList.add('hide');
                return;
            }
        }

        item.classList.remove('hide');
    })
}

const setupFilters = (data) => {
    const searchInput = document.querySelector('#search-input')
    const priceMinInput = document.querySelector('#price-min')
    const priceMaxInput = document.querySelector('#price-max')
    const categorySelect = document.querySelector('.category select')
    const ratingRadios = document.querySelectorAll('input[name="rating-selector"]')

    const handleFilter = () => {
        const checkedRating = document.querySelector('input[name="rating-selector"]:checked')
        const ratingValue = checkedRating ? parseFloat(checkedRating.value) : 0

        filterItems(data, {
            searchText: searchInput ? searchInput.value.trim().toLowerCase() : '',
            priceMin: priceMinInput ? parseInt(priceMinInput.value) : 0,
            priceMax: priceMaxInput ? parseInt(priceMaxInput.value) : 0,
            category: categorySelect ? categorySelect.value : 'all',
            rating: ratingValue,
            extraFunctions: getAllSelectedExtraFunctions()
        })
    }

    if (searchInput) searchInput.addEventListener('keyup', handleFilter)
    if (priceMinInput) priceMinInput.addEventListener('keyup', handleFilter)
    if (priceMaxInput) priceMaxInput.addEventListener('keyup', handleFilter)
    if (categorySelect) categorySelect.addEventListener('change', handleFilter)
    
    ratingRadios.forEach(radio => {
        radio.addEventListener('change', handleFilter)
    })

    document.querySelectorAll(
        '.extra-functions-container input[type="checkbox"]'
    ).forEach(checkboxInput => {
        checkboxInput.addEventListener(
            'change',
            handleFilter
        )
    })
}

const updateItemAvailabeCount = (id, count) => {
    const itemNode = document.querySelector(`.item[item-id="${id}"]`)
    if (itemNode) {
        itemNode.querySelector('.item-available-count').textContent = `Count: ${count}`
        const addBtn = itemNode.querySelector('.item-add')
        if (count === 0) {
            addBtn.classList.add('disabled')
        } else {
            addBtn.classList.remove('disabled')
        }
    }
}

const createViewItem = (item, data) => {
    const cartViewItem = document.createElement('div')
    cartViewItem.classList.add('cart-view-item')

    const cartViewItemImage = document.createElement('div')
    cartViewItemImage.classList.add('image')
    cartViewItemImage.style = `--bgImg: url('${item.imageUrl}')`

    const cartViewItemName = document.createElement('div')
    cartViewItemName.classList.add('name')
    cartViewItemName.textContent = item.name

    const cartViewItemPrice = document.createElement('div')
    cartViewItemPrice.classList.add('price')
    cartViewItemPrice.textContent = item.price

    const itemCount = item.count
    const cartViewItemCount = document.createElement('div')
    cartViewItemCount.classList.add('count')
    const cartViewItemCountDec = document.createElement('div')
    cartViewItemCountDec.classList.add('decrease-count')
    cartViewItemCountDec.textContent = "-"
    const cartViewItemCountValue = document.createElement('div')
    cartViewItemCountValue.classList.add('count-value')
    cartViewItemCountValue.textContent = itemCount
    const cartViewItemCountInc = document.createElement('div')
    cartViewItemCountInc.classList.add('increase-count')
    cartViewItemCountInc.textContent = "+"
    
    const originalItem = data.find(el => el.id === item.id)

    cartViewItemCountDec.addEventListener('click', () => {
        if (item.count > 1) {
            item.count--
            if(originalItem) originalItem.availableCount++
            
            cartViewItemCountValue.textContent = item.count
            cartViewItemTotalItemPrice.textContent = (item.count * item.price).toFixed(2)
            
            if(originalItem) updateItemAvailabeCount(item.id, originalItem.availableCount)
            setTotalPrice()
            updateCartCounter()
            saveCart()
        }
    })

    cartViewItemCountInc.addEventListener('click', () => {
        if (originalItem && originalItem.availableCount > 0) {
            item.count++
            originalItem.availableCount--
            
            cartViewItemCountValue.textContent = item.count
            cartViewItemTotalItemPrice.textContent = (item.count * item.price).toFixed(2)
            
            updateItemAvailabeCount(item.id, originalItem.availableCount)
            setTotalPrice()
            updateCartCounter()
            saveCart()
        } else {
            alert('No more items available')
        }
    })
    
    cartViewItemCount.append(
        cartViewItemCountDec,
        cartViewItemCountValue,
        cartViewItemCountInc
    )

    const cartViewItemTotalItemPrice = document.createElement('div')
    cartViewItemTotalItemPrice.classList.add("total-item-price")
    cartViewItemTotalItemPrice.textContent = (itemCount * item.price).toFixed(2)

    const cartViewItemRemoveItem = document.createElement('div')
    cartViewItemRemoveItem.classList.add('remove-item')
    const cartViewItemRemoveItemImg = document.createElement('img')
    cartViewItemRemoveItemImg.src = "./imgs/delete.png"
    
    cartViewItemRemoveItemImg.addEventListener('click', () => {
        const index = cart.findIndex(el => el.id === item.id)
        cart.splice(index, 1)
        setTotalPrice()
        
        if (originalItem) {
            originalItem.availableCount += item.count;
            updateItemAvailabeCount(item.id, originalItem.availableCount)
        }
        
        cartViewItem.remove()
        updateCartCounter()
        saveCart()
    })
    cartViewItemRemoveItem.appendChild(cartViewItemRemoveItemImg)

    cartViewItem.append(
        cartViewItemImage,
        cartViewItemName,
        cartViewItemPrice,
        cartViewItemCount,
        cartViewItemTotalItemPrice,
        cartViewItemRemoveItem,
    )
    return cartViewItem
}

const setTotalPrice = () => {
    let totalPrice = 0
    for (const el of cart) {
        totalPrice += el.count * el.price
    }

    const totalNode = document.querySelector('#total-price-value')
    if (totalNode) totalNode.textContent = totalPrice.toFixed(2)
}

document.addEventListener('DOMContentLoaded', async () => {

    const response = await fetch('./electronic_items_dataset.json')
    const data = await response.json()
    
    const savedCart = localStorage.getItem('electronic_shop_cart')
    if (savedCart) {
        cart = JSON.parse(savedCart)
        cart.forEach(cartItem => {
            const dataItem = data.find(el => el.id === cartItem.id)
            if (dataItem) {
                dataItem.availableCount -= cartItem.count
                if(dataItem.availableCount < 0) dataItem.availableCount = 0;
            }
        })
        updateCartCounter()
    }

    const items = document.querySelector('.items')
    if (items) {
        data.forEach(el => {
            const div = createItem(el)
            items.appendChild(div)
        })
    }

    setCategoryValues(data)
    setExtraFunctions(data)

    setupFilters(data)

    const cartViewWrapper = document.querySelector('.cart-view-wrapper')
    const cartViewList = document.querySelector('.cart-view-list')

    const closeCart = () => {
        if(cartViewWrapper) cartViewWrapper.classList.add('hide')
    }

    const openCart = () => {
        if(cartViewWrapper) cartViewWrapper.classList.remove('hide')
    }

    const blur = document.querySelector('.blur')
    if(blur) blur.addEventListener('click', closeCart)

    const closeBtn = document.querySelector('#cart-view-close')
    if(closeBtn) closeBtn.addEventListener('click', closeCart)

    const cartIcon = document.querySelector('.cart > div')
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            // Option A
            if (cartViewList) {
                cartViewList.innerHTML = ''
                // Option B
                // document.querySelectorAll('.cart-view-item')
                //     .forEach(elem => elem.remove())

                const cartViewItems = cart.map(item => {
                    return createViewItem(item, data)
                })
                cartViewList.append(...cartViewItems)
            }

            setTotalPrice()
            openCart()
        })
    }

    // setTimeout(() => {
    const loader = document.querySelector('.loader')
    if (loader) loader.classList.add('hide')
    // }, 2500)
})