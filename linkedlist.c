
#include <stdio.h>
#include <stdlib.h>

struct node
{
    int data;
    struct node *next;
};

struct node *head = NULL;

// Function to add a node
void add()
{
    struct node *newnode, *temp;

    newnode = (struct node *)malloc(sizeof(struct node));

    printf("Enter data: ");
    scanf("%d", &newnode->data);

    newnode->next = NULL;

    if (head == NULL)
    {
        head = newnode;
    }
    else
    {
        temp = head;

        while (temp->next != NULL)
        {
            temp = temp->next;
        }

        temp->next = newnode;
    }

    printf("Node added successfully!\n");
}

// Function to delete the last node
void delete()
{
    struct node *temp;

    if (head == NULL)
    {
        printf("List is empty!\n");
    }
    else if (head->next == NULL)
    {
        free(head);
        head = NULL;
        printf("Node deleted!\n");
    }
    else
    {
        temp = head;

        while (temp->next->next != NULL)
        {
            temp = temp->next;
        }

        free(temp->next);
        temp->next = NULL;

        printf("Node deleted!\n");
    }
}

// Function to count nodes
void count()
{
    struct node *temp;
    int c = 0;

    temp = head;

    while (temp != NULL)
    {
        c++;
        temp = temp->next;
    }

    printf("Total nodes = %d\n", c);
}

// Function to display list in reverse using recursion
void reverse(struct node *temp)
{
    if (temp == NULL)
    {
        return;
    }

    reverse(temp->next);

    printf("%d ", temp->data);
}

// Main function
int main()
{
    int choice;

    while (1)
    {
        printf("\n1. Add Node");
        printf("\n2. Delete Node");
        printf("\n3. Count Nodes");
        printf("\n4. Display in Reverse");
        printf("\n5. Exit");

        printf("\nEnter choice: ");
        scanf("%d", &choice);

        switch (choice)
        {
            case 1:
                add();
                break;

            case 2:
                delete();
                break;

            case 3:
                count();
                break;

            case 4:
                printf("Reverse list: ");
                reverse(head);
                printf("\n");
                break;

            case 5:
                exit(0);

            default:
                printf("Invalid choice!\n");
        }
    }

    return 0;
}
