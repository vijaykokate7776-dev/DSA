
#include <stdio.h>

#define SIZE 10

int main()
{
    int hashTable[SIZE];
    int data, key, n;

    // Initialize hash table with -1 (empty)
    for (int i = 0; i < SIZE; i++)
    {
        hashTable[i] = -1;
    }

    printf("Enter number of elements: ");
    scanf("%d", &n);

    // Insert elements into hash table
    for (int i = 0; i < n; i++)
    {
        printf("Enter data: ");
        scanf("%d", &data);

        // Step 1: Calculate hash key
        key = data % SIZE;

        // Step 2, 3 and 4: Handle collision
        int count = 0;

        while (hashTable[key] != -1 && count < SIZE)
        {
            // Find next index using linear probing
            key = (key + 1) % SIZE;
            count++;
        }

        // Step 5: Store data if space is available
        if (count < SIZE)
        {
            hashTable[key] = data;
            printf("Data %d stored at index %d\n",
                   data, key);
        }
        else
        {
            printf("Hash Table is Full!\n");
        }
    }

    // Display hash table
    printf("\nHash Table:\n");

    for (int i = 0; i < SIZE; i++)
    {
        printf("Index %d : ", i);

        if (hashTable[i] == -1)
            printf("Empty\n");
        else
            printf("%d\n", hashTable[i]);
    }

    return 0;
}
